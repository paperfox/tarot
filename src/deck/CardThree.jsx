import CardDeck from './CardDeck';

const titles = ['Past', 'Present', 'Future'];

function CardThree({ tarotContent }) {
  return (
    <CardDeck
      tarotContent={tarotContent}
      heading="Three Card Draw"
      titles={titles}
      deckName="Tarot Deck"
      className="three-card-spread"
    />
  );
}

export default CardThree;
