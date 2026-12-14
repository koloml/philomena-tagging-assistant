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
    const leftRatings = DupeReportRow.#extractRatings(this.#leftImage);
    const rightRatings = DupeReportRow.#extractRatings(this.#rightImage);

    this.#difference.renderRatings(leftRatings, rightRatings);

    const leftRatingsSet = new Set(leftRatings);
    const rightRatingsSet = new Set(rightRatings);

    if (leftRatingsSet.symmetricDifference(rightRatingsSet).size > 0) {
      this.#createRatingFixActions(leftRatings, rightRatings);
    }
  }

  #createRatingFixActions(leftRatings: string[], rightRatings: string[]) {
    this.#leftImage.createRatingButton(rightRatings);
    this.#rightImage.createRatingButton(leftRatings);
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

  static #extractRatings(image: DupeImage): string[] {
    return image.imageContainer.extractActualTags().filter(tagName => ratingTags.includes(tagName)) || [];
  }
}
