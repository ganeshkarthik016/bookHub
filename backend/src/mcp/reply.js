const reply = (data) => ({
    content: [{ type: "text", text: JSON.stringify(data) }],
});

export { reply };
