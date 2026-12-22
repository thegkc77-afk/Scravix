import { DealerProfile } from '../models/DealerProfile.js';
import { ScrapRate } from '../models/ScrapRate.js';
import { VerificationDocument } from '../models/VerificationDocument.js';
import { ScrapRequest } from '../models/ScrapRequest.js';
import { ScrapOffer } from '../models/ScrapOffer.js';
import { Order } from '../models/Order.js';
import { Transaction } from '../models/Transaction.js';
import { Review } from '../models/Review.js';
import { ApiError } from '../utils/ApiError.js';

export const dealerService = {
  async discoverDealers(query) {
    const {
      lat,
      lng,
      pincode,
      radiusKm = 20,
      materialSlug,
      quantityKg,
      dealerType,
      pickupAvailable,
      verificationStatus,
      page = 1,
      limit = 12,
    } = query;

    const matchStage = {
      isAvailable: true,
      verificationStatus: { $ne: 'suspended' },
    };

    if (pincode) matchStage['address.pincode'] = pincode;
    if (materialSlug && materialSlug !== 'all') {
      matchStage.acceptedMaterialSlugs = materialSlug;
    }
    if (quantityKg) {
      const qty = Number(quantityKg);
      matchStage.minQtyKg = { $lte: qty };
      matchStage.maxQtyKg = { $gte: qty };
    }
    if (dealerType && dealerType !== 'all') {
      matchStage.dealerType = dealerType;
    }
    if (pickupAvailable === 'true') {
      matchStage.pickupAvailable = true;
    }
    if (verificationStatus && verificationStatus !== 'all') {
      matchStage.verificationStatus = verificationStatus;
    }

    const skip = (Number(page) - 1) * Number(limit);

    if (lat !== undefined && lng !== undefined) {
      const pipeline = [
        {
          $geoNear: {
            near: { type: 'Point', coordinates: [Number(lng), Number(lat)] },
            distanceField: 'distanceMeters',
            maxDistance: Number(radiusKm) * 1000,
            spherical: true,
            query: matchStage,
          },
        },
        {
          $addFields: {
            distanceKm: { $round: [{ $divide: ['$distanceMeters', 1000] }, 2] },
            distanceType: 'straight_line_km',
          },
        },
        {
          $match: {
            $expr: { $lte: ['$distanceKm', '$serviceRadiusKm'] },
          },
        },
        {
          $project: {
            email: 0,
            phone: 0,
          },
        },
        {
          $facet: {
            items: [{ $skip: skip }, { $limit: Number(limit) }],
            total: [{ $count: 'count' }],
          },
        },
      ];

      const [result] = await DealerProfile.aggregate(pipeline);
      return {
        dealers: result?.items || [],
        total: result?.total?.[0]?.count || 0,
        page: Number(page),
        limit: Number(limit),
      };
    }

    const [dealers, total] = await Promise.all([
      DealerProfile.find(matchStage)
        .select('-email -phone')
        .sort({ verificationStatus: 1, createdAt: -1 })
        .skip(skip)
        .limit(Number(limit)),
      DealerProfile.countDocuments(matchStage),
    ]);

    return { dealers, total, page: Number(page), limit: Number(limit) };
  },

  async getPublicDealerProfile(dealerId) {
    const dealer = await DealerProfile.findById(dealerId).select('-email -phone');
    if (!dealer) throw new ApiError(404, 'Dealer profile not found');

    const [rates, reviews] = await Promise.all([
      ScrapRate.find({ dealerId: dealer._id, isActive: true }).populate('materialId', 'name slug unit'),
      Review.find({ dealerId: dealer._id, moderationStatus: 'published' })
        .populate('customerId', 'name')
        .sort({ createdAt: -1 })
        .limit(10),
    ]);

    return { dealer, rates, reviews };
  },

  async getDealerDashboard(userId) {
    const dealer = await DealerProfile.findOne({ userId });
    if (!dealer) throw new ApiError(404, 'Dealer profile not found');

    const [incomingCount, offers, orders, transactions] = await Promise.all([
      ScrapRequest.countDocuments({
        matchedDealerIds: dealer._id,
        status: { $in: ['open', 'offers_received'] },
      }),
      ScrapOffer.find({ dealerId: dealer._id }).sort({ createdAt: -1 }).limit(10),
      Order.find({ dealerId: dealer._id }).sort({ createdAt: -1 }).limit(10),
      Transaction.find({ dealerId: dealer._id }).sort({ createdAt: -1 }).limit(10),
    ]);

    const totalScrapCollectedKg = transactions.reduce((s, t) => s + t.weightKg, 0);
    const totalPaidToSellers = transactions.reduce((s, t) => s + t.finalAmount, 0);
    const recordedResaleRevenue = transactions.reduce(
      (s, t) => s + (t.resaleRevenueRecorded || 0),
      0
    );
    const recordedExpenses = transactions.reduce(
      (s, t) => s + (t.dealerExpenseRecorded || 0),
      0
    );

    const profileChecks = [
      Boolean(dealer.businessName),
      Boolean(dealer.description),
      dealer.acceptedMaterialSlugs.length > 0,
      dealer.verificationStatus === 'approved',
    ];
    const profileCompletionPct = Math.round(
      (profileChecks.filter(Boolean).length / profileChecks.length) * 100
    );

    return {
      dealer,
      metrics: {
        incomingRequestsCount: incomingCount,
        pendingOffersCount: offers.filter((o) => o.status === 'pending').length,
        acceptedOffersCount: offers.filter((o) => o.status === 'accepted').length,
        activePickupsCount: orders.filter((o) => !['ORDER_COMPLETED', 'CANCELLED'].includes(o.status)).length,
        completedOrdersCount: orders.filter((o) => o.status === 'ORDER_COMPLETED').length,
        totalScrapCollectedKg,
        totalPaidToSellers,
        recordedResaleRevenue,
        recordedExpenses,
        profileCompletionPct,
      },
      offers,
      orders,
      transactions,
    };
  },

  async addVerificationDocument(userId, payload, fileInfo) {
    const dealer = await DealerProfile.findOne({ userId });
    if (!dealer) throw new ApiError(404, 'Dealer profile not found');

    const doc = await VerificationDocument.create({
      dealerId: dealer._id,
      userId,
      documentType: payload.documentType,
      fileUrl: fileInfo.url,
      publicId: fileInfo.publicId,
      isPrivate: true,
      status: 'pending',
    });

    if (dealer.verificationStatus === 'pending') {
      dealer.verificationStatus = 'under_review';
      await dealer.save();
    }

    return doc;
  },
};
