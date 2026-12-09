import { Button } from '@/shared/ui';
import './SearchButton.css';

interface SearchButtonProps {
  disabled: boolean;
}

export function SearchButton({ disabled }: SearchButtonProps) {
  return (
    <Button className="search-button" type="submit" aria-label="Search" disabled={disabled}>
      Search
    </Button>
  );
}
