import React, { useState } from 'react';
import { Plus, UploadCloud } from 'lucide-react';

interface AddNewCardProps {
  onClickOpenModal: () => void;
  onDropFilesOrText: (payload: { files?: File[]; text?: string }) => void;
}

export const AddNewCard: React.FC<AddNewCardProps> = ({
  onClickOpenModal,
  onDropFilesOrText,
}) => {
  const [isDragging, setIsDragging] = useState(false);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    const files = Array.from(e.dataTransfer.files || []);
    if (files.length > 0) {
      onDropFilesOrText({ files });
      return;
    }

    const droppedText =
      e.dataTransfer.getData('text/uri-list') || e.dataTransfer.getData('text/plain');
    if (droppedText?.trim()) {
      onDropFilesOrText({ text: droppedText.trim() });
    }
  };

  return (
    <div
      onClick={onClickOpenModal}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onClickOpenModal();
        }
      }}
      className={`group break-inside-avoid mb-5 flex min-h-[218px] flex-col items-center justify-center rounded-[22px] border-2 border-dashed p-6 text-center transition-all cursor-pointer ${
        isDragging
          ? 'border-[var(--brand)] bg-[var(--brand-soft)] scale-[1.01] shadow-lg'
          : 'border-[var(--brand-dashed)] bg-white/60 backdrop-blur-md hover:border-[var(--brand)] hover:bg-[var(--brand-tint)]'
      }`}
    >
      <div
        className={`btn-brand mb-3.5 flex h-12 w-12 items-center justify-center rounded-full transition-transform duration-200 ${
          isDragging ? 'scale-110' : 'group-hover:scale-110'
        }`}
      >
        {isDragging ? (
          <UploadCloud className="h-6 w-6" />
        ) : (
          <Plus className="h-6 w-6 stroke-[2.5]" />
        )}
      </div>

      <h3 className="text-[15.5px] font-bold text-[var(--text-main)]">
        {isDragging ? 'Drop to Save Instantly!' : 'Add New Card'}
      </h3>
      <p className="mt-1 text-[12.5px] text-[var(--text-muted)] max-w-[210px] leading-relaxed">
        วางลิงก์ Facebook, ไฟล์, หรือโน้ตเพื่อเก็บได้ทันที...
      </p>
    </div>
  );
};
