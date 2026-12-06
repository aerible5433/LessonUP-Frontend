const app = Vue.createApp({
    data() {
        return {
            sortBy: "topic",
            sortOrder: "ascending",
            cart: [],
            showCart: false,
            name: "",
            phone: "",
            lessons: []
        }
    },
    created() {
        fetch("http://localhost:3000/lessons")
            .then(response => response.json())
            .then(data => {
                this.lessons = data;
            })
            .catch(error => {
                console.log("Error loading lessons:", error);
            });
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
        },
        cartLessons() {
            return this.cart.map(id => {
                return this.lessons.find(lesson => lesson.id === id);
            });
        },
        validCheckout() {
            return /^[a-zA-Z]+( [a-zA-Z]+)*$/.test(this.name)
                && /^[0-9]+$/.test(this.phone)
                && this.cart.length > 0;
        }
    },
    methods: {
        addToCart(lesson) {
            if (lesson.space > 0) {
                this.cart.push(lesson.id);
                lesson.space--;
            }
        },
        removeFromCart(lesson, index) {
            this.cart.splice(index, 1);
            lesson.space++;
        },
        toggleCart() {
            this.showCart = !this.showCart;
        },
        checkout() {
            if (this.validCheckout) {
                alert("Your order has been submitted!");
                this.cart = [];
                this.name = "";
                this.phone = "";
                this.showCart = false;
            }
        }
    }
});
app.mount("#app");