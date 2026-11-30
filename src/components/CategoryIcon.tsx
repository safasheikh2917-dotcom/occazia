import React from 'react';
import {
  Building2,
  CakeSlice,
  Camera,
  ChefHat,
  ClipboardCheck,
  Flower2,
  Lightbulb,
  Music,
  PartyPopper,
  Tent,
  Trees,
  UtensilsCrossed,
  Volume2,
} from 'lucide-react';
import { ServiceCategorySlug } from '../types';

interface CategoryIconProps {
  name: string;
  className?: string;
}

export function CategoryIcon({ name, className = 'w-5 h-5' }: CategoryIconProps) {
  switch (name) {
    case 'Trees':
      return <Trees className={className} aria-hidden="true" />;
    case 'ChefHat':
      return <ChefHat className={className} aria-hidden="true" />;
    case 'Building2':
      return <Building2 className={className} aria-hidden="true" />;
    case 'UtensilsCrossed':
      return <UtensilsCrossed className={className} aria-hidden="true" />;
    case 'Flower2':
      return <Flower2 className={className} aria-hidden="true" />;
    case 'ClipboardCheck':
      return <ClipboardCheck className={className} aria-hidden="true" />;
    case 'Camera':
      return <Camera className={className} aria-hidden="true" />;
    case 'Tent':
      return <Tent className={className} aria-hidden="true" />;
    case 'Music':
      return <Music className={className} aria-hidden="true" />;
    default:
      return <Building2 className={className} aria-hidden="true" />;
  }
}

export function FacilitySymbol({
  categorySlug,
  providerSlug,
  className = 'w-6 h-6',
}: {
  categorySlug: ServiceCategorySlug;
  providerSlug?: string;
  className?: string;
}) {
  if (providerSlug === 'saffron-table-desserts') {
    return <CakeSlice className={className} aria-hidden="true" />;
  }
  if (providerSlug === 'noor-lights-drapery') {
    return <Lightbulb className={className} aria-hidden="true" />;
  }
  if (providerSlug === 'chiltan-sound-av-equipment') {
    return <Volume2 className={className} aria-hidden="true" />;
  }
  if (providerSlug === 'kids-fun-zone-mascots') {
    return <PartyPopper className={className} aria-hidden="true" />;
  }

  switch (categorySlug) {
    case 'catering-food':
      return <UtensilsCrossed className={className} aria-hidden="true" />;
    case 'event-decoration':
      return <Flower2 className={className} aria-hidden="true" />;
    case 'event-planning-management':
      return <ClipboardCheck className={className} aria-hidden="true" />;
    case 'photography-videography':
      return <Camera className={className} aria-hidden="true" />;
    case 'furniture-tents-equipment':
      return <Tent className={className} aria-hidden="true" />;
    case 'entertainment-activities':
      return <Music className={className} aria-hidden="true" />;
    default:
      return <Building2 className={className} aria-hidden="true" />;
  }
}
