'use client';

import { useState } from 'react';
import toast from 'react-hot-toast';
import Button from '../ui/Button';
import { uploadWhatsappMedia } from '../../services/whatsapp.service';

export default function MediaUploader({
  onUploaded,
}: {
  onUploaded: (media: { url: string; path: string; filename: string }) => void;
}) {
  const [uploading, setUploading] = useState(false);
  const [file, setFile] = useState<File | null>(null);

  const upload = async () => {
    if (!file) return;
    setUploading(true);
    try {
      const media = await uploadWhatsappMedia(file);
      onUploaded(media);
      setFile(null);
      toast.success('Media uploaded');
    } catch {
      toast.error('Media upload failed');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
      <input
        type="file"
        accept="image/png,image/jpeg,image/webp,image/gif,video/mp4,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/zip,audio/mpeg,audio/ogg,audio/wav"
        onChange={(event) => setFile(event.target.files?.[0] ?? null)}
        className="text-sm"
      />
      <Button variant="secondary" onClick={upload} disabled={!file || uploading}>
        {uploading ? 'Uploading...' : 'Upload media'}
      </Button>
    </div>
  );
}
