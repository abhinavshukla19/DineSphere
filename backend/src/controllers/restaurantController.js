// Restaurant discovery controller — the geospatial engine (Week 2 core deliverable).
//
// GET /restaurants runs a $geoNear aggregation pipeline when the caller supplies their
// coordinates: it returns restaurants sorted by a blend of geographic distance and rating,
// paginated, and filterable by cuisine / minimum rating / max distance. Without coordinates
// it falls back to a plain rating-sorted list so the simplest frontend call still works.

import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiError } from '../utils/ApiError.js';
import { Restaurant, toGeoPoint } from '../models/Restaurant.js';
import { num, KM_TO_METERS } from '../utils/geo.js';

// Shape an aggregation result (plain object) into the frontend restaurant shape.
function formatAggregated(doc) {
  const [lng, lat] = doc.location.coordinates;
  return {
    id: doc._id.toString(),
    name: doc.name,
    lat,
    lng,
    image: doc.image,
    cuisines: doc.cuisines,
    rating: doc.rating,
    address: doc.address,
    verified: doc.verified,
    ownerId: doc.ownerId ? doc.ownerId.toString() : undefined,
    distanceKm: doc.distanceMeters != null ? Number((doc.distanceMeters / 1000).toFixed(2)) : undefined,
  };
}

// GET /restaurants
export const listRestaurants = asyncHandler(async (req, res) => {
  const { lat, lng, cuisine, minRating, maxDistanceKm } = req.query;
  const page = Math.max(1, num(req.query.page, 1));
  const limit = Math.min(50, Math.max(1, num(req.query.limit, 20)));
  const skip = (page - 1) * limit;

  const hasCoords = lat !== undefined && lng !== undefined;

  // Shared filters applied in both branches.
  const match = {};
  if (cuisine) match.cuisines = { $in: [new RegExp(`^${cuisine}$`, 'i')] };
  if (minRating !== undefined) match.rating = { $gte: num(minRating, 0) };

  if (hasCoords) {
    const userLat = num(lat, 0);
    const userLng = num(lng, 0);

    // $geoNear MUST be the first stage; it uses the 2dsphere index and returns distance.
    const pipeline = [
      {
        $geoNear: {
          near: { type: 'Point', coordinates: [userLng, userLat] },
          distanceField: 'distanceMeters',
          spherical: true,
          query: match,
          ...(maxDistanceKm !== undefined
            ? { maxDistance: num(maxDistanceKm, 5) * KM_TO_METERS }
            : {}),
        },
      },
      // Composite relevance score: closer + higher-rated ranks first.
      // distance is normalised to km; each rating star offsets ~0.7km of distance.
      {
        $addFields: {
          relevance: {
            $subtract: [{ $divide: ['$distanceMeters', 1000] }, { $multiply: ['$rating', 0.7] }],
          },
        },
      },
      { $sort: { relevance: 1 } },
      {
        $facet: {
          data: [{ $skip: skip }, { $limit: limit }],
          meta: [{ $count: 'total' }],
        },
      },
    ];

    const [result] = await Restaurant.aggregate(pipeline);
    const total = result.meta[0]?.total || 0;
    return res.json({
      data: result.data.map(formatAggregated),
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    });
  }

  // Fallback: no coordinates supplied — plain paginated, rating-sorted list.
  const [docs, total] = await Promise.all([
    Restaurant.find(match).sort({ rating: -1 }).skip(skip).limit(limit),
    Restaurant.countDocuments(match),
  ]);

  return res.json({
    data: docs.map((d) => d.toJSON()),
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit),
  });
});

// GET /restaurants/:id
export const getRestaurant = asyncHandler(async (req, res) => {
  const restaurant = await Restaurant.findById(req.params.id);
  if (!restaurant) throw ApiError.notFound('Restaurant not found.');
  res.json(restaurant.toJSON());
});

// POST /restaurants  (merchant creating an additional venue)
export const createRestaurant = asyncHandler(async (req, res) => {
  const { name, lat, lng, image, cuisines, address } = req.body;
  if (!name || lat === undefined || lng === undefined) {
    throw ApiError.badRequest('name, lat and lng are required.');
  }
  const restaurant = await Restaurant.create({
    name,
    location: toGeoPoint(lat, lng),
    image,
    cuisines,
    address,
    ownerId: req.user._id,
    verified: false,
  });
  res.status(201).json(restaurant.toJSON());
});

// POST /restaurants/:id/verify  (admin only)
export const verifyRestaurant = asyncHandler(async (req, res) => {
  const restaurant = await Restaurant.findByIdAndUpdate(
    req.params.id,
    { verified: Boolean(req.body.verified) },
    { new: true }
  );
  if (!restaurant) throw ApiError.notFound('Restaurant not found.');
  res.json(restaurant.toJSON());
});
