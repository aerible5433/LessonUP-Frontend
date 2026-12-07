const app = Vue.createApp({
    data() {
        return {
            sortBy: "topic",
            sortOrder: "ascending",
            cart: [],
            showCart: false,
            name: "",
            phone: "",
            submitting: false,
            search: "",
            searchResults: null,
            teachers: [],
            selectedTeacher: "",
            lessons: []
        }
    },
    created() {
        fetch("https://lessonup-backend-m00998514.onrender.com/lessons")
            .then(response => response.json())
            .then(data => {
                this.lessons = data;
            })
            .catch(error => {
                console.log("Error loading lessons:", error);
            });

        fetch("https://lessonup-backend-m00998514.onrender.com/teachers")
            .then(response => response.json())
            .then(data => {
                this.teachers = data;
            })
            .catch(error => {
                console.log("Error loading teachers:", error);
            });
    },
    computed: {
        sortedLessons() {
            var results = this.lessons.filter(lesson => {
                return this.searchResults === null
                    || this.searchResults.includes(lesson.id);
            });

            if (this.selectedTeacher !== "") {
                var teacher = this.teachers.find(item => {
                    return item.id === this.selectedTeacher;
                });

                if (teacher) {
                    results = results.filter(lesson => {
                        return teacher.lessonIds.includes(lesson.id);
                    });
                }
            }

            return results.sort((a, b) => {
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
                && this.cart.length > 0
                && !this.submitting;
        }
    },
    methods: {
        searchLessons() {
            var query = this.search;

            fetch("https://lessonup-backend-m00998514.onrender.com/search?q=" + encodeURIComponent(query))
                .then(response => response.json())
                .then(data => {
                    if (this.search === query) {
                        this.searchResults = data.map(lesson => lesson.id);
                    }
                })
                .catch(error => {
                    console.log("Error searching lessons:", error);
                });
        },
        addToCart(lesson) {
            if (!this.submitting && lesson.space > 0) {
                this.cart.push(lesson.id);
                lesson.space--;
            }
        },
        removeFromCart(lesson, index) {
            if (!this.submitting) {
                this.cart.splice(index, 1);
                lesson.space++;
            }
        },
        toggleCart() {
            this.showCart = !this.showCart;
        },
        checkout() {
            if (!this.validCheckout) {
                return;
            }

            this.submitting = true;

            var selectedLessons = [...new Set(this.cart)];

            var order = {
                name: this.name,
                phone: this.phone,
                lessons: selectedLessons.map(id => ({
                    lessonId: id,
                    space: this.cart.filter(item => item === id).length
                }))
            };

            fetch("https://lessonup-backend-m00998514.onrender.com/orders", {
                method: "POST",
                headers: {"Content-Type": "application/json"},
                body: JSON.stringify(order)
            })
            .then(response => {
                if (!response.ok) {
                    throw new Error("Order failed");
                }

                return Promise.all(selectedLessons.map(id => {
                    var lesson = this.lessons.find(item => item.id === id);

                    return fetch("https://lessonup-backend-m00998514.onrender.com/lessons/" + id, {
                        method: "PUT",
                        headers: {"Content-Type": "application/json"},
                        body: JSON.stringify({space: lesson.space})
                    }).then(response => {
                        if (!response.ok) {
                            throw new Error("Lesson update failed");
                        }
                    });
                }));
            })
            .then(() => {
                alert("Your order has been submitted!");
                this.cart = [];
                this.name = "";
                this.phone = "";
                this.showCart = false;
            })
            .catch(error => {
                alert("Checkout could not be completed. Check the order before retrying.");
                console.log(error);
            })
            .finally(() => {
                this.submitting = false;
            });
        }
    }
});
app.mount("#app");