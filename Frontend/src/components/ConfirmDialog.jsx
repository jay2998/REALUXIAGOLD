import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle } from 'lucide-react';

const ConfirmDialog = ({ isOpen, onClose, onConfirm, title, message, confirmText = 'Confirm', cancelText = 'Cancel', confirmButtonClass = 'bg-rose-600 hover:bg-rose-500' }) => {
  if (!isOpen) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <motion.div
            initial={{ scale: 0.9, y: 50 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.9, y: 50 }}
            className="glass-card p-8 rounded-3xl w-full max-w-sm text-center relative"
          >
            <AlertTriangle className="w-12 h-12 text-rose-600 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-theme-text mb-2">{title}</h2>
            <p className="text-slate-500 mb-8">{message}</p>

            <div className="flex gap-3 justify-center">
              <button onClick={onClose} className="btn-secondary px-6 py-3">
                {cancelText}
              </button>
              <button onClick={onConfirm} className={`btn-primary px-6 py-3 ${confirmButtonClass}`}>
                {confirmText}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default ConfirmDialog;