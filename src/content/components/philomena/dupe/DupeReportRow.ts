import { BaseComponent } from "$content/components/base/BaseComponent";
import DupeDiff from "$content/components/philomena/dupe/DupeDiff";
import DupeImage from "$content/components/philomena/dupe/DupeImage";
import { ratingTags } from "$config/tags";
import { on } from "$content/components/events/comms";
import { EVENT_TOGGLE_ACTION_BUTTONS } from "$content/components/events/dupe-report-row-events";

export default class DupeReportRow extends BaseComponent {
  readonly #leftImage: DupeImage;
  readonly #rightImage: DupeImage;
  readonly #difference: DupeDiff;

  constructor(leftCell: HTMLElement, rightCell: HTMLElement, diffCell: HTMLElement, reportOptions: HTMLElement) {
    super(reportOptions);

    this.#leftImage = new DupeImage(leftCell);
    this.#rightImage = new DupeImage(rightCell);
    this.#difference = new DupeDiff(diffCell);
  }

  protected build() {
    this.#leftImage.initialize();
    this.#rightImage.initialize();
    this.#difference.initialize();
  }

  protected init() {
    this.#extractAndRenderSourcesIcons();
    this.#extractAndDisplayRatings();

    on(this.#leftImage.container, EVENT_TOGGLE_ACTION_BUTTONS, this.#updateActionButtonsDisabled.bind(this));
    on(this.#rightImage.container, EVENT_TOGGLE_ACTION_BUTTONS, this.#updateActionButtonsDisabled.bind(this));
  }

  #extractAndRenderSourcesIcons() {
    this.#difference.renderSources(
      this.#leftImage.imageContainer.extractSources(),
      this.#rightImage.imageContainer.extractSources(),
    );
  }

  #extractAndDisplayRatings() {
    const leftRating = DupeReportRow.#extractRating(this.#leftImage);
    const rightRating = DupeReportRow.#extractRating(this.#rightImage);

    this.#difference.renderRatings(leftRating, rightRating);

    if (leftRating !== rightRating && leftRating && rightRating) {
      this.#createRatingFixActions(leftRating, rightRating);
    }
  }

  #createRatingFixActions(leftRating: string, rightRating: string) {
    this.#leftImage.createRatingButton(rightRating);
    this.#rightImage.createRatingButton(leftRating);
  }

  #updateActionButtonsDisabled(event: CustomEvent<boolean>) {
    const shouldBeDisabled = event.detail;

    event.stopPropagation();

    for (const maybeButtonElement of [this.#leftImage.actionButton, this.#rightImage.actionButton]) {
      if (!maybeButtonElement) {
        continue;
      }

      maybeButtonElement.disabled = shouldBeDisabled;
    }
  }

  static #extractRating(image: DupeImage): string | null {
    return image.imageContainer.extractActualTags().find(tagName => ratingTags.includes(tagName)) || null;
  }
}
