// src/Components/BusItem.jsx
import React from 'react';
import { List } from 'react-native-paper';

export default function BusItem({ bus, onPress }) {
  const title = bus.name || bus.routeName || 'Route';
  const description = bus.etaText || `Stops: ${bus.stops?.length || 0}`;
  return (
    <List.Item
      title={title}
      description={description}
      left={(props) => <List.Icon {...props} icon="bus" />}
      onPress={onPress}
    />
  );
}
