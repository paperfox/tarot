import { Button, ButtonGroup, ButtonToolbar } from 'react-bootstrap';
import InfoTooltip from './InfoTooltip';

function SpreadToggle({ options, selected, onSelect }) {
  const unavailable = options.find(({ disabled }) => disabled);

  return (
    <ButtonToolbar aria-label="Choose a spread" className="flex-center mb-4">
      <ButtonGroup>
        {options.map(({ id, label, disabled }) => (
          <Button
            variant="primary"
            key={id}
            disabled={disabled}
            aria-pressed={selected === id}
            onClick={() => onSelect(id)}
          >
            {label}
          </Button>
        ))}
      </ButtonGroup>
      {unavailable && (
        <InfoTooltip label={`Why is ${unavailable.label} unavailable?`} text="Available on large screens only" />
      )}
    </ButtonToolbar>
  );
}

export default SpreadToggle;
