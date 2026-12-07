const app = Vue.createApp({
    // Stores the data used throughout the website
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

    // Loads the lessons and teachers when the app starts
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
            // Filters lessons based on the search results
            var results = this.lessons.filter(lesson => {
                return this.searchResults === null
                    || this.searchResults.includes(lesson.id);
            });

            // Shows lessons belonging to the selected teacher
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

            // Sorts lessons in ascending or descending order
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

        // Finds the lesson details using the IDs in the cart
        cartLessons() {
            return this.cart.map(id => {
                return this.lessons.find(lesson => lesson.id === id);
            });
        },

        // Checks that the name and phone number are valid
        validCheckout() {
            return /^[a-zA-Z]+( [a-zA-Z]+)*$/.test(this.name)
                && /^[0-9]+$/.test(this.phone)
                && this.cart.length > 0
                && !this.submitting;
        }
    },
    methods: {
        // Sends the search query to the backend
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

        // Adds a lesson to the cart and reduces its available spaces
        addToCart(lesson) {
            if (!this.submitting && lesson.space > 0) {
                this.cart.push(lesson.id);
                lesson.space--;
            }
        },

        // Removes a lesson from the cart and restores its space
        removeFromCart(lesson, index) {
            if (!this.submitting) {
                this.cart.splice(index, 1);
                lesson.space++;
            }
        },

        // Switches between the lessons and shopping cart
        toggleCart() {
            this.showCart = !this.showCart;
        },

        checkout() {
            if (!this.validCheckout) {
                return;
            }

            this.submitting = true;

            // Gets each selected lesson ID without duplicates
            var selectedLessons = [...new Set(this.cart)];

            // Creates the order with customer details and lesson quantities
            var order = {
                name: this.name,
                phone: this.phone,
                lessons: selectedLessons.map(id => ({
                    lessonId: id,
                    space: this.cart.filter(item => item === id).length
                }))
            };

            // Sends the order to the backend using POST
            fetch("https://lessonup-backend-m00998514.onrender.com/orders", {
                method: "POST",
                headers: {"Content-Type": "application/json"},
                body: JSON.stringify(order)
            })
            .then(response => {
                if (!response.ok) {
                    throw new Error("Order failed");
                }

                // Updates the remaining lesson spaces using PUT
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
                // Confirms the order and clears the shopping cart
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

// Connects the Vue app to the HTML page
app.mount("#app");