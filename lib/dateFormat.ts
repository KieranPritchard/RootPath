// Date formatting utility using Intl.DateTimeFormat
export const dateFormat = new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
});
