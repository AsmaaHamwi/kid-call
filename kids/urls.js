import express from 'express';
import { addKid, getKidsOf, getAllKids, callKid } from './kids.js';
import { validateAddingKid, validateGetKidsOf, numericIdParam } from './validators.js';

export const router = express.Router();

router.post('/', validateAddingKid, addKid);

router.get('/admin/all', getAllKids);

router.get('/:id', validateGetKidsOf, getKidsOf);

router.post('/:id/call', numericIdParam(), callKid);
