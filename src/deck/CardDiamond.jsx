import CardDeck from './CardDeck';

// Draw order: top, left, bottom, right
const titles = ['Situation', 'Challenge', 'Advice', 'Outcome'];

function CardDiamond({ tarotContent, toggle }) {
  return (
    <CardDeck
      tarotContent={tarotContent}
      toggle={toggle}
      heading="Four Card Draw"
      titles={titles}
      deckName="Four Card Tarot Deck"
      className="four-card-spread"
    />
  );
}

export default CardDiamond;
