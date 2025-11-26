// @ts-nocheck
'use client';

import { useEffect } from 'react';
import usePlacesAutocomplete, { getGeocode, getLatLng } from 'use-places-autocomplete';
import { Input } from '@/components/ui/input';
import { useFormContext } from 'react-hook-form';

interface LocationSearchInputProps {
  onSelect: ({ address, lat, lng }: { address: string; lat: number; lng: number; }) => void;
  defaultValue?: string;
}

export default function LocationSearchInput({ onSelect, defaultValue }: LocationSearchInputProps) {
  const { register, setValue: setFormValue, watch } = useFormContext();
  const {
    ready,
    value,
    suggestions: { status, data },
    setValue,
    clearSuggestions,
  } = usePlacesAutocomplete({
    requestOptions: {
      /* Define search scope here */
    },
    debounce: 300,
    defaultValue,
  });

  const locationValue = watch('location');

  useEffect(() => {
    if (locationValue !== value) {
      setValue(locationValue, false);
    }
  }, [locationValue, setValue, value]);

  const handleInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    setValue(e.target.value);
    setFormValue('location', e.target.value);
  };

  const handleSelect = ({ description }: { description: string }) => () => {
    setValue(description, false);
    setFormValue('location', description);
    clearSuggestions();

    getGeocode({ address: description }).then((results) => {
      const { lat, lng } = getLatLng(results[0]);
      console.log('📍 Coordinates: ', { lat, lng });
      onSelect({ address: description, lat, lng });
    });
  };

  const renderSuggestions = () =>
    data.map((suggestion) => {
      const {
        place_id,
        structured_formatting: { main_text, secondary_text },
      } = suggestion;

      return (
        <li
          key={place_id}
          onClick={handleSelect(suggestion)}
          className="p-2 cursor-pointer hover:bg-accent"
        >
          <strong>{main_text}</strong> <small>{secondary_text}</small>
        </li>
      );
    });

  return (
    <div className="relative">
      <Input
        {...register('location')}
        value={value}
        onChange={handleInput}
        disabled={!ready}
        placeholder="Dove si svolge l'evento?"
      />
      {status === 'OK' && (
        <ul className="absolute z-10 w-full mt-1 bg-card border rounded-md shadow-lg">
          {renderSuggestions()}
        </ul>
      )}
    </div>
  );
}
