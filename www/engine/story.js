export class StoryEngine {

    constructor() {
        this.currentParagraph = 0;
    }

    open(story) {

        const overlay =
            document.getElementById('story-overlay');

        overlay.classList.add('active');

        this.currentParagraph = 0;

        const title =
            document.getElementById('story-title');

        title.textContent = story.title;

        const container =
            document.getElementById(
                'story-content-container'
            );

        container.innerHTML = '';

        story.paragraphs.forEach(text => {

            const p = document.createElement('p');

            p.className = 'story-paragraph';
            p.textContent = text;

            container.appendChild(p);
        });

        this.reveal();
    }

    reveal() {

        const paragraphs =
            document.querySelectorAll(
                '.story-paragraph'
            );

        if (this.currentParagraph <
            paragraphs.length) {

            paragraphs[this.currentParagraph]
                .classList.add('visible');

            this.currentParagraph++;
        }
    }

}
