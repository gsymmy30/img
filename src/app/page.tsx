'use client';

import { useEditorStore } from '@/stores/editorStore';
import UploadScreen from '@/components/upload/UploadScreen';
import Editor from '@/components/editor/Editor';
import { AnimatePresence, motion } from 'framer-motion';

export default function Home() {
  const hasImage = useEditorStore((s) => !!s.image.src);

  return (
    <AnimatePresence mode="wait">
      {hasImage ? (
        <motion.div
          key="editor"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          className="h-screen"
        >
          <Editor />
        </motion.div>
      ) : (
        <motion.div
          key="upload"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          className="h-screen"
        >
          <UploadScreen />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
