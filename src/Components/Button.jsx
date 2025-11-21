// src/Components/Button.jsx
import React from 'react';
import { Button as PaperButton } from 'react-native-paper';

export default function Button({ children, ...props }) {
  return (
    <PaperButton mode="contained" uppercase={false} {...props}>
      {children}
    </PaperButton>
  );
}
