import { DealerProfile } from '../models/DealerProfile.js';

/**
 * Matches eligible dealers for a scrap request using MongoDB 2dsphere geospatial
 * distance, service radius, accepted material slugs, and collection capacity.
 */
export const matchDealersForRequest = async ({
  coordinates,
  materialSlugs,
  totalWeightKg,
  pickupMode = 'doorstep',
  requireApprovedOnly = true,
}) => {
  const statusFilter = requireApprovedOnly
    ? { verificationStatus: 'approved' }
    : { verificationStatus: { $in: ['approved', 'under_review', 'pending'] } };

  const query = {
    ...statusFilter,
    isAvailable: true,
    minQtyKg: { $lte: totalWeightKg },
    maxQtyKg: { $gte: totalWeightKg },
    acceptedMaterialSlugs: { $in: materialSlugs },
    ...(pickupMode === 'doorstep' ? { pickupAvailable: true } : {}),
  };

  const matched = await DealerProfile.aggregate([
    {
      $geoNear: {
        near: { type: 'Point', coordinates },
        distanceField: 'distanceMeters',
        spherical: true,
        query,
      },
    },
    {
      $addFields: {
        distanceKm: { $round: [{ $divide: ['$distanceMeters', 1000] }, 2] },
      },
    },
    {
      $match: {
        $expr: { $lte: ['$distanceKm', '$serviceRadiusKm'] },
      },
    },
    {
      $sort: { distanceKm: 1, ratingAverage: -1 },
    },
    {
      $limit: 25,
    },
  ]);

  return matched;
};
