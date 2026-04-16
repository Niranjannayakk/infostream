// Fetch INR-based currency rates and update the sidebar card.
const API_URL = "https://open.er-api.com/v6/latest/INR";

document.addEventListener("DOMContentLoaded", function () {

  fetch(API_URL)
    .then((response) => {
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      return response.json();
    })
    .then(data => {
      if (!data || !data.rates) {
        throw new Error("Invalid exchange-rate payload");
      }

      // Keep short readable date text from the API timestamp.
      const fullDate = typeof data.time_last_update_utc === "string"
        ? data.time_last_update_utc
        : "";
      const cleanDate = fullDate
        ? fullDate.split(" ").slice(0, 4).join(" ")
        : "recently";

      // Convert API values to "1 <foreign> = X INR".
      const rates = {
        USD: (1 / data.rates.USD).toFixed(2),
        EUR: (1 / data.rates.EUR).toFixed(2),
        GBP: (1 / data.rates.GBP).toFixed(2),
        JPY: (1 / data.rates.JPY).toFixed(2)
      };

      const rateElements = document.querySelectorAll(
        ".exchange-row strong"
      );

      const dateElements = document.querySelectorAll(
        ".exchange-updated"
      );

      if (rateElements.length < 4) {
        return;
      }

      // Index order must match `home.html` rows: USD, EUR, GBP, JPY.
      rateElements[0].textContent = `${rates.USD} INR`;
      rateElements[1].textContent = `${rates.EUR} INR`;
      rateElements[2].textContent = `${rates.GBP} INR`;
      rateElements[3].textContent = `${rates.JPY} INR`;

      dateElements.forEach(span => {
        span.textContent = `(updated ${cleanDate})`;
      });

    })
    .catch(error => {
      console.error("Error fetching exchange rates:", error);

      const dateElements = document.querySelectorAll(".exchange-updated");
      dateElements.forEach((span) => {
        span.textContent = "(update unavailable)";
      });
    });

});
