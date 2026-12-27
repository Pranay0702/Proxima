import { Router } from 'express';
import {
  applyToJob, createJob, deleteJob, getApplicants, getJobs, setJobOpen, withdrawApplication,
} from '../controller/job.controller.js';
import { authMiddleware } from '../middleware/auth.middleware.js';

const router = Router();
router.use(authMiddleware);
router.get('/', getJobs);
router.post('/', createJob);
router.patch('/:id', setJobOpen);
router.delete('/:id', deleteJob);
router.get('/:id/applicants', getApplicants);
router.post('/:id/apply', applyToJob);
router.delete('/:id/apply', withdrawApplication);

export default router;
