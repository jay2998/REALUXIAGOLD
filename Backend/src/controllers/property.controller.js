const propertyService = require('../services/property.service');
const catchAsync = require('../../utils/catchAsync');

function getUser(req) {
  return req.user;
}



const search = catchAsync(async (req, res) => {
  const properties = await propertyService.searchProperties(req.query);
  res.json(properties);
});

const getSaved = catchAsync(async (req, res) => {
  const properties = await propertyService.getSaved({ user: getUser(req), query: req.query });
  res.json(properties);
});

const toggleSave = catchAsync(async (req, res) => {
  const { id } = req.params;
  const result = await propertyService.saveToggle({ user: getUser(req), propertyId: id });
  res.json(result);
});

const getById = catchAsync(async (req, res) => {
  const property = await propertyService.getById({ propertyId: req.params.id });
  res.json(property);
});

const getMine = catchAsync(async (req, res) => {
  const properties = await propertyService.getMine({ user: getUser(req) });
  res.json(properties);
});

const uploadedFiles = (req) => ({
  files: req.files?.images || [],
  video: req.files?.video?.[0] || null,
});

const create = catchAsync(async (req, res) => {
  const { files, video } = uploadedFiles(req);
  const property = await propertyService.createProperty({
    user: getUser(req),
    files,
    video,
    body: req.body,
  });
  res.status(201).json(property);
});

const update = catchAsync(async (req, res) => {
  const { files, video } = uploadedFiles(req);
  const property = await propertyService.updateProperty({
    user: getUser(req),
    propertyId: req.params.id,
    files,
    video,
    body: req.body,
  });
  res.json(property);
});

const toggleStatus = catchAsync(async (req, res) => {
  const result = await propertyService.toggleStatus({
    user: getUser(req),
    propertyId: req.params.id,
    status: req.body.status,
  });
  res.json(result);
});

const toggleFeatured = catchAsync(async (req, res) => {
  const result = await propertyService.toggleFeatured({
    user: getUser(req),
    propertyId: req.params.id,
    isFeatured: req.body.isFeatured,
  });
  res.json(result);
});

const remove = catchAsync(async (req, res) => {
  const result = await propertyService.deleteProperty({ user: getUser(req), propertyId: req.params.id });
  res.json(result);
});

module.exports = {
  search,
  getSaved,
  toggleSave,
  getById,
  getMine,
  create,
  update,
  toggleStatus,
  toggleFeatured,
  remove,
};

