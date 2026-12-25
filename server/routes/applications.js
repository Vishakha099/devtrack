
const router = require('express').Router();
const { isValidObjectId, Types } = require('mongoose');
const Application = require('../models/Application');

router.use(require('../middleware/requireAuth'));

router.param('id', (req, res, next, id) =>
  isValidObjectId(id) ? next() : res.status(404).json({ message: 'Not found' }));

// allow only these fields from the user
const pick = ({ company, role, status, notes } = {}) =>
  JSON.parse(JSON.stringify({ company, role, status, notes }));

router.get('/', async (req, res) => {
  res.json(await Application.find({ user: req.userId }).sort('-createdAt'));
});

router.post('/', async (req, res) => {
  const item = new Application({ ...pick(req.body), user: req.userId });
  const error = item.validateSync();
  if (error) return res.status(400).json({ message: error.message });
  res.status(201).json(await item.save());
});

router.patch('/:id', async (req, res) => {
  const item = await Application.findOne({ _id: req.params.id, user: req.userId });
  if (!item) return res.status(404).json({ message: 'Not found' });
  item.set(pick(req.body));
  const error = item.validateSync();
  if (error) return res.status(400).json({ message: error.message });
  res.json(await item.save());
});

router.delete('/:id', async (req, res) => {
  const item = await Application.findOneAndDelete({ _id: req.params.id, user: req.userId });
  if (!item) return res.status(404).json({ message: 'Not found' });
  res.json({ message: 'Deleted' });
});

module.exports = router;