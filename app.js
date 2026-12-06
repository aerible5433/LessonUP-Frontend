const app = Vue.createApp({
    data() {
        return {
            sortBy: "topic",
            sortOrder: "ascending",
            cart: [],
            lessons: [
                {id: 1, topic: "Drama", location: "Camden", price: 65, space: 5, image: "images/drama.jpg"},
                {id: 2, topic: "Maths", location: "Hendon", price: 80, space: 5, image: "images/maths.jpg"},
                {id: 3, topic: "English", location: "Barnet", price: 75, space: 5, image: "images/english.jpg"},
                {id: 4, topic: "Science", location: "Finchley", price: 90, space: 5, image: "images/science.jpg"},
                {id: 5, topic: "Music Technology", location: "Wembley", price: 120, space: 5, image: "images/musictech.jpg"},
                {id: 6, topic: "Instrument Lessons", location: "Camden", price: 110, space: 5, image: "images/instrument.jpg"},
                {id: 7, topic: "Dance Class", location: "Edgware", price: 60, space: 5, image: "images/dance.jpg"},
                {id: 8, topic: "Sports Class", location: "Hendon", price: 50, space: 5, image: "images/sports.jpg"},
                {id: 9, topic: "Information Technology", location: "Wembley", price: 100, space: 5, image: "images/it.jpg"},
                {id: 10, topic: "Photography", location: "Enfield", price: 85, space: 5, image: "images/photography.jpg"}
            ]
        }
    },

    computed: {
        sortedLessons() {
            return this.lessons.slice().sort((a, b) => {
                if (a[this.sortBy] < b[this.sortBy]) {
                    return this.sortOrder === "ascending" ? -1 : 1;
                }

                if (a[this.sortBy] > b[this.sortBy]) {
                    return this.sortOrder === "ascending" ? 1 : -1;
                }

                return 0;
            });
        }
    },

    methods: {
        addToCart(lesson) {
            if (lesson.space > 0) {
                this.cart.push(lesson.id);
                lesson.space--;
            }
        }
    }
});

app.mount("#app");