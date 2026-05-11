import express from 'express';

import {
  createRecord,
  deleteRecordById,
  getRecordById,
  listRecords,
  updateRecordById,
} from '../lib/records-store.js';

const router = express.Router();

function parseRecordId(idParam) {
  const id = Number.parseInt(idParam, 10);

  if (Number.isNaN(id) || id <= 0) {
    return null;
  }

  return id;
}

router.get('/', async function(req, res, next) {
  try {
    const searchText = typeof req.query.q === 'string' ? req.query.q : '';
    const records = await listRecords(searchText);

    res.json({ records });
  } catch (error) {
    next(error);
  }
});

router.post('/', async function(req, res, next) {
  try {
    const date = typeof req.body.date === 'string' ? req.body.date.trim() : '';
    const itemName = typeof req.body.itemName === 'string' ? req.body.itemName.trim() : '';
    const price = Number(req.body.price);

    if (!date || !itemName || Number.isNaN(price)) {
      res.status(400).json({ message: '請提供有效的日期、商品名稱與價格。' });
      return;
    }

    const record = await createRecord({ date, itemName, price });

    res.status(201).json({ record });
  } catch (error) {
    next(error);
  }
});

router.get('/:id', async function(req, res, next) {
  try {
    const id = parseRecordId(req.params.id);

    if (!id) {
      res.status(400).json({ message: '資料編號格式不正確。' });
      return;
    }

    const record = await getRecordById(id);

    if (!record) {
      res.status(404).json({ message: '找不到指定資料。' });
      return;
    }

    res.json({ record });
  } catch (error) {
    next(error);
  }
});

router.put('/:id', async function(req, res, next) {
  try {
    const id = parseRecordId(req.params.id);
    const date = typeof req.body.date === 'string' ? req.body.date.trim() : '';
    const itemName = typeof req.body.itemName === 'string' ? req.body.itemName.trim() : '';
    const price = Number(req.body.price);

    if (!id) {
      res.status(400).json({ message: '資料編號格式不正確。' });
      return;
    }

    if (!date || !itemName || Number.isNaN(price)) {
      res.status(400).json({ message: '請提供有效的日期、商品名稱與價格。' });
      return;
    }

    const record = await updateRecordById(id, { date, itemName, price });

    if (!record) {
      res.status(404).json({ message: '找不到指定資料。' });
      return;
    }

    res.json({ record });
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', async function(req, res, next) {
  try {
    const id = parseRecordId(req.params.id);

    if (!id) {
      res.status(400).json({ message: '資料編號格式不正確。' });
      return;
    }

    const deleted = await deleteRecordById(id);

    if (!deleted) {
      res.status(404).json({ message: '找不到指定資料。' });
      return;
    }

    res.status(204).send();
  } catch (error) {
    next(error);
  }
});

export default router;