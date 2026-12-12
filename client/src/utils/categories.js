import { LuBookOpen, LuBus, LuEllipsis, LuShoppingBag, LuUtensils } from 'react-icons/lu';

export const CATEGORIES = ['Food', 'Travel', 'Shopping', 'Education', 'Others'];

export const CATEGORY_META = {
  Food: { icon: LuUtensils, color: 'var(--cat-food)' },
  Travel: { icon: LuBus, color: 'var(--cat-travel)' },
  Shopping: { icon: LuShoppingBag, color: 'var(--cat-shopping)' },
  Education: { icon: LuBookOpen, color: 'var(--cat-education)' },
  Others: { icon: LuEllipsis, color: 'var(--cat-others)' },
};
