import React from 'react';
import { buildApiUrl } from '../utils/api';

function resolveImageUrl(imagePath) {
  if (typeof imagePath !== 'string' || !imagePath.trim()) return null;

  const path = imagePath.trim();
  if (/^(https?:)?\/\//i.test(path)) return path;
  if (/^[a-z][a-z\d+.-]*:/i.test(path)) return null;

  return buildApiUrl(path);
}

export default function DatabaseImage({ imagePath, onError, ...imageProps }) {
  const src = resolveImageUrl(imagePath);
  if (!src) return null;

  return (
    <img
      {...imageProps}
      src={src}
      onError={(event) => {
        event.currentTarget.style.visibility = 'hidden';
        onError?.(event);
      }}
    />
  );
}
