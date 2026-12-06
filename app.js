const app = Vue.createApp({
    data() {
        return {
            lessons: [
                {id: 1, topic: "Drama", location: "Camden", price: 65, space: 5},
                {id: 2, topic: "Maths", location: "Hendon", price: 80, space: 5},
                {id: 3, topic: "English", location: "Barnet", price: 75, space: 5},
                {id: 4, topic: "Science", location: "Finchley", price: 90, space: 5},
                {id: 5, topic: "Music Technology", location: "Wembley", price: 120, space: 5},
                {id: 6, topic: "Instrument Lessons", location: "Camden", price: 110, space: 5},
                {id: 7, topic: "Dance Class", location: "Edgware", price: 60, space: 5},
                {id: 8, topic: "Sports Class", location: "Hendon", price: 50, space: 5},
                {id: 9, topic: "Information Technology", location: "Wembley", price: 100, space: 5},
                {id: 10, topic: "Photography", location: "Enfield", price: 85, space: 5}
            ]
        }
    }
});

app.mount("#app");