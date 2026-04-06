import { Router } from 'express';
import { upload } from '../../middleware/upload';
import { uploadPhotoHandler } from './upload.controller';

const router = Router();

router.post('/photo', upload.single('file'), uploadPhotoHandler);

export default router;
