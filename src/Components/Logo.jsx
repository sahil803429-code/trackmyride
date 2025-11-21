// src/Components/Logo.jsx
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

export default function Logo({ size = 48 }) {
  return (
    <View style={[styles.container, { width: size, height: size, borderRadius: size / 2 }]}>
      <Text style={styles.text}>RR</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#0A84FF',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 4,
  },
  text: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 18,
  }
});
