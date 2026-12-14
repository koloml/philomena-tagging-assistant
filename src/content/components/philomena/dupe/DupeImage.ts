import { BaseComponent } from "$content/components/base/BaseComponent";
import ImageContainer from "$content/components/philomena/ImageContainer";
import { ratingTags } from "$config/tags";
import ScrapedAPI from "$lib/philomena/scraping/ScrapedAPI";
import { emit } from "$content/components/events/comms";
import { EVENT_TOGGLE_ACTION_BUTTONS } from "$content/components/events/dupe-report-row-events";

export default class DupeImage extends BaseComponent {
  readonly imageContainer: ImageContainer;
  readonly #flexContainer: HTMLElement;
  #actionButton: HTMLButtonElement | null = null;
  #suggestedRating: string[] | null = null;

  constructor(container: HTMLElement) {
    super(container);

    const flexContainer = this.container.querySelector<HTMLElement>(':scope > .flex');

    if (!flexContainer) {
      throw new Error('Missing flex container inside the dupe row!');
    }

    const imageContainerElement = flexContainer.querySelector<HTMLElement>('.image-container');

    if (!imageContainerElement) {
      throw new Error('Missing image container inside the dupe row!');
    }

    this.#flexContainer = flexContainer;
    this.imageContainer = new ImageContainer(imageContainerElement);
    this.imageContainer.initialize();
  }

  get actionButton() {
    return this.#actionButton;
  }

  createRatingButton(suggestedRatings: string[]): void {
    if (this.#actionButton) {
      this.#actionButton.remove();
    }

    this.#suggestedRating = suggestedRatings;

    const buttonElement = document.createElement('button');
    buttonElement.textContent = `Should be ${suggestedRatings.join(', ')}`;
    buttonElement.addEventListener('click', this.#onClickApplyRating.bind(this));
    buttonElement.classList.add('button');

    this.#flexContainer.append(buttonElement);

    this.#actionButton = buttonElement;
  }

  #onClickApplyRating(event: MouseEvent) {
    if (!this.#actionButton) {
      return;
    }

    const actionButton = this.#actionButton;

    event.preventDefault();

    const imageId = this.imageContainer.container.dataset.imageId;

    if (!imageId) {
      throw new Error('Missing image ID!');
    }

    const ratingsSet = new Set(ratingTags);
    const suggestedRatingsSet = new Set(this.#suggestedRating || []).intersection(ratingsSet);

    if (!this.#suggestedRating || suggestedRatingsSet.size === 0) {
      throw new Error('Suggested rating is unrecognized as rating tag!');
    }

    emit(this.container, EVENT_TOGGLE_ACTION_BUTTONS, true);

    actionButton.textContent = `Changing to ${this.#suggestedRating}...`;

    const numericImageId = Number.parseInt(imageId);

    DupeImage.#scrapedApi
      .updateImageTags(
        numericImageId,
        imageTagsSet => imageTagsSet.difference(ratingsSet).union(suggestedRatingsSet),
      )
      .then(() => {
        // For now, there does not appear to be an option to force-refresh the duplicate report, aside from maybe
        // calling Claim/Unclaim actions programmatically. Maybe I could simulate it by just adding the necessary DOM
        // for Keep Source/Keep Target buttons, but I will keep it this way for now.
        actionButton.textContent = 'Updated, refresh page';
      })
      .catch(error => {
        alert(`Failed to update ratings for ${numericImageId}`);
        console.error(error);
      });
  }

  static readonly #scrapedApi = new ScrapedAPI();
}
