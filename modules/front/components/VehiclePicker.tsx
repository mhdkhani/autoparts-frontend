'use client';
import { useEffect, useRef } from 'react';
import { type VehicleInput } from '../account/previewStore';
import { mountVehiclePicker } from './vehicle-picker';

export function VehiclePicker({ initial, onChange }: {
  initial?: VehicleInput; onChange: (selection: VehicleInput | null) => void;
}) {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => mountVehiclePicker(root.current!, initial, onChange), [initial, onChange]);
  return <div ref={root} className="vehicle-picker" />;
}
