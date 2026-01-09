import { CheerioCrawler } from "crawlee";
import { Actor } from "apify";
await Actor.init();
const crawler = new CheerioCrawler({
    async requestHandler({ $, request, addRequests, pushData, log }) {
        if (request.label === "DETAIL") {
            const $result = $('[data-testid="find-results-section-title"] ul li').first();
            const rating = $result
                .find('[data-testid="ratingGroup--container"] span span.ipc-rating-star--rating')
                .text();
            const IMDbUrl = $result.find("div.ipc-title a").attr()?.["href"];
            pushData({
                url: `https://imdb.com${IMDbUrl}`,
                rating: `${rating}/10`,
                title: request.userData.title,
            });
        }
        else {
            const movieNames = $(".page-kind-TOP10 section > div > div > table > tbody > tr > td > button")
                .map((i, el) => $(el).text())
                .toArray();
            movieNames.forEach((name) => addRequests([
                {
                    url: `https://www.imdb.com/find/?q=${encodeURIComponent(name)}`,
                    label: "DETAIL",
                    userData: { title: name },
                },
            ]));
        }
    },
});
await crawler.run(["https://www.netflix.com/tudum/top10"]);
crawler.log.info("Exporting data");
await crawler.exportData("dataset.json");
await Actor.exit();
