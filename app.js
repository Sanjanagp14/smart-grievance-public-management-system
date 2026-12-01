const API_URL = "http://127.0.0.1:8001";
// Display an uploaded grievance photo
// ========================================
// PROFESSIONAL GRIEVANCE PHOTO PREVIEW
// ========================================

function grievanceImageHTML(imagePath) {
    if (!imagePath) {
        return "";
    }

    const cleanPath = String(imagePath)
        .replace(/^\/?uploads\//, "")
        .replace(/^\/+/, "");

    const imageURL = `${API_URL}/uploads/${cleanPath}`;

    return `
        <section class="grievance-photo-card">
            <div class="grievance-photo-header">
                <div class="grievance-photo-icon">📷</div>

                <div class="grievance-photo-heading">
                    <h4>Attached Photo</h4>
                    <p>Photo submitted with this grievance</p>
                </div>
            </div>

            <button
                type="button"
                class="grievance-photo-preview"
                data-photo-url="${imageURL}"
                aria-label="Enlarge attached grievance photo"
            >
                <img
                    src="${imageURL}"
                    alt="Photo attached to grievance"
                    loading="lazy"
                    onerror="this.closest('.grievance-photo-card').style.display='none';"
                >

                <span class="grievance-photo-overlay">
                    <span class="grievance-photo-zoom-icon">⤢</span>
                    <span>Click to enlarge</span>
                </span>
            </button>

            <div class="grievance-photo-footer">
                <span>📎 Grievance attachment</span>
                <span class="grievance-photo-view-label">View photo ↗</span>
            </div>
        </section>
    `;
}
// ========================================

// CITIZEN REGISTRATION

// ========================================



const registerForm =

    document.getElementById("registerForm");





if (registerForm) {



    registerForm.addEventListener(

        "submit",

        async function (event) {



            // IMPORTANT:

            // Stop the browser from refreshing

            // the registration page.



            event.preventDefault();





            // Get form values



            const name =

                document.getElementById(

                    "registerName"

                ).value.trim();





            const email =

                document.getElementById(

                    "registerEmail"

                ).value.trim();





            const phone =

                document.getElementById(

                    "registerPhone"

                ).value.trim();





            const password =

                document.getElementById(

                    "registerPassword"

                ).value;





            const message =

                document.getElementById(

                    "registerMessage"

                );





            // Show message



            message.textContent =

                "Creating your account...";



            message.style.color =

                "#2563eb";





            try {



                // Send registration request

                // to FastAPI backend



                const response =

                    await fetch(

                        `${API_URL}/auth/register`,

                        {

                            method: "POST",



                            headers: {

                                "Content-Type":

                                    "application/json"

                            },



                            body: JSON.stringify({



                                name: name,



                                email: email,



                                phone: phone,



                                password: password



                            })



                        }

                    );





                const data =

                    await response.json();





                // Successful registration



                if (response.ok) {




                    message.textContent =

                        "Registration successful! Redirecting to login...";



                    message.style.color =

                        "green";





                    // Clear form



                    registerForm.reset();





                    // Send citizen to login page



                    setTimeout(

                        function () {



                            window.location.href =

                                "login.html";



                        },

                        1500

                    );





                } else {



                    // Backend returned an error



                    message.textContent =

                        data.detail ||

                        "Registration failed.";



                    message.style.color =

                        "red";



                }





            } catch (error) {



                console.error(

                    "Registration error:",

                    error

                );





                message.textContent =

                    "Cannot connect to server.";



                message.style.color =

                    "red";



            }



        }

    );



}





// ========================================

// LOGIN

// ========================================



const loginForm = document.getElementById("loginForm");



if (loginForm) {



    loginForm.addEventListener("submit", async function (event) {



        event.preventDefault();



        const email =

            document.getElementById("loginEmail").value;



        const password =

            document.getElementById("loginPassword").value;



        const message =

            document.getElementById("loginMessage");



        message.textContent = "Logging in...";



        try {



            const response = await fetch(

                `${API_URL}/auth/login`,

                {

                    method: "POST",



                    headers: {

                        "Content-Type": "application/json"

                    },



                    body: JSON.stringify({

                        email: email,

                        password: password

                    })

                }

            );



            const data = await response.json();



            if (response.ok) {



                message.textContent = "Login successful!";



                localStorage.setItem(

                    "citizen",

                    JSON.stringify(data)

                );



                setTimeout(function () {



                    window.location.href =

                        "dashboard.html";



                }, 1000);



            } else {



                message.textContent =

                    data.detail ||

                    "Invalid email or password.";



            }



        } catch (error) {



            console.error(error);



            message.textContent =

                "Cannot connect to server.";



        }



    });



}





// ========================================

// CITIZEN DASHBOARD / NAVIGATION

// ========================================



const logoutButton =

    document.getElementById("logoutButton");



if (logoutButton) {



    const citizenData =

        localStorage.getItem("citizen");



    if (citizenData) {



        const citizen =

            JSON.parse(citizenData);



        const welcomeName =

            document.getElementById("welcomeName");



        if (welcomeName) {



            const name =

                citizen.name ||

                citizen.full_name ||

                citizen.email ||

                "Citizen";



            welcomeName.textContent =

                "Welcome, " + name;



        }



    }





    logoutButton.addEventListener(

        "click",

        function () {



            localStorage.removeItem("citizen");



            window.location.href =

                "login.html";



        }

    );



}





// ========================================

// SUBMIT GRIEVANCE
// ========================================

const grievanceForm = document.getElementById("grievanceForm");

let detectedCategory = "";
let classificationTimer = null;

const titleInput = document.getElementById("grievanceTitle");
const descriptionInput = document.getElementById("grievanceDescription");
const grievanceMessage = document.getElementById("grievanceMessage");


async function detectCategoryAutomatically() {
    console.log("AI function entered");

    try {
        const title = document.getElementById("grievanceTitle")?.value.trim() || "";
        const description = document.getElementById("grievanceDescription")?.value.trim() || "";
        console.log("Title value:", JSON.stringify(title));
        console.log("Description value:", JSON.stringify(description));
        const message = document.getElementById("grievanceMessage");

        if (!title || !description) {
    console.log("AI waiting: please fill in both title and description.");
    detectedCategory = "";
    return;
}

        console.log("Backend URL:", API_URL);
        console.log("Sending AI request now...");

        const response = await fetch(`${API_URL}/ai/classify`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                complaint_text: `${title}\n${description}`
            })
        });

        console.log("AI response status:", response.status);

       

const data = await response.json();
console.log("AI response data:", data);

if (!response.ok) {
    throw new Error(data.detail || `HTTP ${response.status}`);
}

const classification = data.result || data;

console.log("Extracted classification:", classification);

if (!classification.predicted_category) {
    throw new Error("No category was returned. Check the API response.");
}

detectedCategory = classification.predicted_category;

console.log("AI classification successful:", detectedCategory);


if (grievanceMessage) {
    grievanceMessage.textContent =
        "AI detected category: " +
        (classification.category_name ||
            detectedCategory.replaceAll("_", " "));
    grievanceMessage.style.color = "green";
}




        

    } catch (error) {
        detectedCategory = "";
        console.error("AI classification error:", error);

        const message = document.getElementById("grievanceMessage");
        if (message) {
            message.textContent = `AI classification failed: ${error.message}`;
            message.style.color = "red";
        }
    }
}



[titleInput, descriptionInput].forEach((field) => {
    if (!field) {
        console.error("AI input field was not found.");
        return;
    }

    field.addEventListener("input", () => {
        clearTimeout(classificationTimer);

        classificationTimer = setTimeout(() => {
            detectCategoryAutomatically();
        }, 700);
    });
});

if (grievanceForm) {
    grievanceForm.addEventListener("submit", async function (event) {
        event.preventDefault();

        const title = document.getElementById("grievanceTitle").value.trim();
        let category = "";
        const location = document.getElementById("grievanceLocation").value.trim();
        const description = document.getElementById("grievanceDescription").value.trim();
        const message = document.getElementById("grievanceMessage");
        const citizenData = localStorage.getItem("citizen");

        if (!citizenData) {
            message.textContent = "Please login before submitting a grievance.";
            message.style.color = "red";
            return;
        }

        const citizen = JSON.parse(citizenData);
        
        // Automatically detect the grievance category using AI.
        message.textContent = "Detecting the appropriate category...";
        message.style.color = "inherit";

        try {
            const classificationResponse = await fetch(
                `${API_URL}/ai/classify`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        complaint_text: `${title}\n${description}`
                    })
                }
            );

            const classificationData =
                await classificationResponse.json();
                const classification = classificationData.result || classificationData;

            if (!classificationResponse.ok) {
                throw new Error(
                    classificationData.detail ||
                    "AI classification failed."
                );
            }

            category = classification.predicted_category;
            if (!category) {
                throw new Error(
                    "The AI did not return a category."
                );
            }

            console.log("AI detected category:", category);

        } catch (error) {
            console.error("AI classification error:", error);
            message.textContent =
                "Could not detect the category. Please try again.";
            message.style.color = "red";
            return;
        }

        const formData = new FormData();
        formData.append("citizen_id", String(citizen.citizen_id));
        formData.append("title", title);
        formData.append("category", category);
        formData.append("location", location);
        formData.append("description", description);

        const selectedImage = document.getElementById("grievanceImage")?.files?.[0];
        if (selectedImage) {
            formData.append("image", selectedImage);
        }

        message.textContent = "Submitting grievance...";
        message.style.color = "inherit";

        try {
            const response = await fetch(`${API_URL}/grievances/submit`, {
                method: "POST",
                body: formData
            });

            const data = await response.json();

           if (response.ok) {
    const priority = data.priority || "Pending";
    const reason = data.priority_reason || "Priority assessment completed.";

    message.innerHTML = `
        <strong>Grievance submitted successfully!</strong><br>
        Grievance ID: ${data.grievance_id}<br><br>
        Your Complaint Priority:
        <strong>${priority.toUpperCase()}</strong><br>
        ${reason}
    `;

    message.style.color = "green";
    grievanceForm.reset();

    const previewContainer = document.getElementById("imagePreviewContainer");
    if (previewContainer) previewContainer.style.display = "none";

} else {
    message.textContent = data.detail || "Failed to submit grievance.";
    message.style.color = "red";
}
        } catch (error) {
            console.error("Error submitting grievance:", error);
            message.textContent = "Cannot connect to server.";
            message.style.color = "red";
        }
    });
}


// MY GRIEVANCES

// ========================================



const grievancesContainer =

    document.getElementById(

        "grievancesContainer"

    );





if (grievancesContainer) {



    loadMyGrievances();



}





async function loadMyGrievances() {



    const loadingMessage =

        document.getElementById(

            "grievancesLoading"

        );



    const noGrievances =

        document.getElementById(

            "noGrievances"

        );





    // Get logged-in citizen



    const citizenData =

        localStorage.getItem("citizen");





    if (!citizenData) {



        loadingMessage.textContent =

            "Please login to view your grievances.";



        return;



    }





    const citizen =

        JSON.parse(citizenData);





    try {



        const response = await fetch(

            `${API_URL}/grievances/my/${citizen.citizen_id}`

        );





        const data =

            await response.json();





        if (!response.ok) {



            loadingMessage.textContent =

                data.detail ||

                "Unable to load grievances.";



            return;



        }





        // Hide loading message



        loadingMessage.style.display =

            "none";





        // If there are no grievances



        if (

            !data.grievances ||

            data.grievances.length === 0

        ) {



            noGrievances.style.display =

                "block";



            return;



        }





        // Display every grievance



        data.grievances.forEach(

            function (grievance) {



                const card =

                    document.createElement("div");



                card.className =

                    "grievance-card";





                // Format date



                const date =

                    grievance.created_at

                        ? new Date(

                            grievance.created_at

                          ).toLocaleDateString(

                            "en-IN",

                            {

                                day: "2-digit",

                                month: "short",

                                year: "numeric"

                            }

                          )

                        : "Not available";





                card.innerHTML = `



                    <div class="grievance-card-header">



                        <div>



                            <h3>

                                ${grievance.title}

                            </h3>



                            <span class="grievance-id">

                                Grievance ID:

                                #${grievance.grievance_id}

                            </span>



                        </div>





                        <span class="status-badge">

                            ${grievance.status || "Submitted"}

                        </span>



                    </div>





                    <div class="grievance-info">



                        <div class="info-item">



                            <span class="info-label">

                                Category

                            </span>



                            <span class="info-value">

                                ${grievance.category || "Not specified"}

                            </span>



                        </div>





                        <div class="info-item">



                            <span class="info-label">

                                Location

                            </span>



                            <span class="info-value">

                                ${grievance.location || "Not specified"}

                            </span>



                        </div>





                        <div class="info-item">



                            <span class="info-label">

                                Submitted On

                            </span>



                            <span class="info-value">

                                ${date}

                            </span>



                        </div>



                    </div>




                  ${grievanceImageHTML(grievance.image_path)}
                    <div class="grievance-description">



                        <strong>

                            Description

                        </strong>



                        ${grievance.description}



                    </div>

                    <a

                     href="track-grievance.html?id=${grievance.grievance_id}"

                     class="track-button"

                    >

                     Track Status →

                    </a>



                `;





                grievancesContainer.appendChild(

                    card

                );



            }

        );



    } catch (error) {



        console.error(

            "Error loading grievances:",

            error

        );



        loadingMessage.textContent =

            "Unable to connect to the server.";



    }



}

// ========================================

// CITIZEN DASHBOARD STATISTICS

// ========================================



const totalGrievancesElement =

    document.getElementById("totalGrievances");



const pendingGrievancesElement =

    document.getElementById("pendingGrievances");



const resolvedGrievancesElement =

    document.getElementById("resolvedGrievances");



const notificationsElement =

    document.getElementById("notifications");





// Only run this code on the dashboard page



if (

    totalGrievancesElement &&

    pendingGrievancesElement &&

    resolvedGrievancesElement &&

    notificationsElement

) {



    loadDashboardStats();



}





async function loadDashboardStats() {



    // Get logged-in citizen



    const citizenData =

        localStorage.getItem("citizen");





    if (!citizenData) {



        console.log(

            "No logged-in citizen found."

        );



        return;



    }





    const citizen =

        JSON.parse(citizenData);





    try {



        // Call backend dashboard API



        const response = await fetch(

            `${API_URL}/grievances/stats/${citizen.citizen_id}`

        );





        const data =

            await response.json();





        // Check whether API request was successful



        if (!response.ok) {



            console.error(

                "Unable to load dashboard statistics:",

                data.detail

            );



            return;



        }





        // Update Total Grievances



        totalGrievancesElement.textContent =

            data.total_grievances;





        // Update Pending Grievances



        pendingGrievancesElement.textContent =

            data.pending;





        // Update Resolved Grievances



        resolvedGrievancesElement.textContent =

            data.resolved;





        // Update Notifications



        notificationsElement.textContent =

            data.notifications;





    } catch (error) {



        console.error(

            "Error loading dashboard statistics:",

            error

        );



    }



}

// ========================================

// RECENT GRIEVANCES ON DASHBOARD

// ========================================



const recentGrievancesContainer =

    document.getElementById(

        "recentGrievancesContainer"

    );



const recentGrievancesLoading =

    document.getElementById(

        "recentGrievancesLoading"

    );



const recentNoGrievances =

    document.getElementById(

        "recentNoGrievances"

    );





// Only run on dashboard page



if (

    recentGrievancesContainer &&

    recentGrievancesLoading &&

    recentNoGrievances

) {



    loadRecentGrievances();



}





async function loadRecentGrievances() {



    const citizenData =

        localStorage.getItem("citizen");





    // Check whether citizen is logged in



    if (!citizenData) {



        recentGrievancesLoading.textContent =

            "Please login to view your grievances.";



        return;



    }





    const citizen =

        JSON.parse(citizenData);





    try {



        // Get citizen's grievances



        const response = await fetch(

            `${API_URL}/grievances/my/${citizen.citizen_id}`

        );





        const data =

            await response.json();





        if (!response.ok) {



            recentGrievancesLoading.textContent =

                data.detail ||

                "Unable to load recent grievances.";



            return;



        }





        // Hide loading message



        recentGrievancesLoading.style.display =

            "none";





        const grievances =

            data.grievances || [];





        // If there are no grievances



        if (grievances.length === 0) {



            recentNoGrievances.style.display =

                "block";



            return;



        }





        // Show only the latest 3 grievances



        const recentGrievances =

            grievances.slice(0, 3);





        recentGrievances.forEach(

            function (grievance) {



                const card =

                    document.createElement("div");



                card.className =

                    "recent-grievance-card";





                // Format date



                const date =

                    grievance.created_at

                        ? new Date(

                            grievance.created_at

                          ).toLocaleDateString(

                            "en-IN",

                            {

                                day: "2-digit",

                                month: "short",

                                year: "numeric"

                            }

                          )

                        : "Not available";





                card.innerHTML = `



                    <div class="recent-grievance-header">



                        <div>



                            <h3>

                                ${grievance.title}

                            </h3>



                            <span class="recent-grievance-id">

                                Grievance ID:

                                #${grievance.grievance_id}

                            </span>



                        </div>





                        <span class="recent-status">

                            ${grievance.status || "Submitted"}

                        </span>



                    </div>





                    <div class="recent-grievance-details">



                        <div>



                            <span class="recent-label">

                                Category

                            </span>



                            <span class="recent-value">

                                ${grievance.category || "Not specified"}

                            </span>



                        </div>





                        <div>



                            <span class="recent-label">

                                Location

                            </span>



                            <span class="recent-value">

                                ${grievance.location || "Not specified"}

                            </span>



                        </div>





                        <div>



                            <span class="recent-label">

                                Submitted

                            </span>



                            <span class="recent-value">

                                ${date}

                            </span>



                        </div>



                    </div>





                    <div class="recent-description">



                        ${grievance.description}



                    </div>





                    <a 

                      href="track-grievance.html?id=${grievance.grievance_id}" 

                     class="recent-track-link" 

>

                        Track Status →

                    </a>



                `;





                recentGrievancesContainer.appendChild(

                    card

                );



            }

        );





    } catch (error) {



        console.error(

            "Error loading recent grievances:",

            error

        );



        recentGrievancesLoading.textContent =

            "Unable to connect to the server.";



    }



}

// ========================================

// TRACK GRIEVANCE PAGE

// ========================================



const trackingContent =

    document.getElementById("trackingContent");



const trackingLoading =

    document.getElementById("trackingLoading");



const trackingError =

    document.getElementById("trackingError");





if (

    trackingContent &&

    trackingLoading &&

    trackingError

) {



    loadTrackedGrievance();



}





async function loadTrackedGrievance() {



    // Get logged-in citizen



    const citizenData =

        localStorage.getItem("citizen");





    if (!citizenData) {



        trackingLoading.style.display =

            "none";



        trackingError.textContent =

            "Please login to track your grievance.";



        trackingError.style.display =

            "block";



        return;



    }





    const citizen =

        JSON.parse(citizenData);









    const urlParams = new URLSearchParams(window.location.search);



const grievanceId = urlParams.get("id");



if (!grievanceId) {



    trackingLoading.style.display = "none";



    trackingError.textContent =

        "No grievance ID was provided.";



    trackingError.style.display = "block";



    return;

}





    try {



        const response = await fetch(

            `${API_URL}/grievances/track/${grievanceId}`

        );





        const grievance =

            await response.json();





        if (!response.ok) {



            trackingLoading.style.display =

                "none";



            trackingError.textContent =

                grievance.detail ||

                "Unable to load grievance.";



            trackingError.style.display =

                "block";



            return;



        }





        // Security check:

        // Make sure this grievance belongs

        // to the logged-in citizen.



        if (

            grievance.citizen_id !==

            citizen.citizen_id

        ) {



            trackingLoading.style.display =

                "none";



            trackingError.textContent =

                "You are not authorized to view this grievance.";



            trackingError.style.display =

                "block";



            return;



        }





        // Hide loading



        trackingLoading.style.display =

            "none";





        // Show content



        trackingContent.style.display =

            "block";





        // Fill grievance details



        document.getElementById(

            "trackingTitle"

        ).textContent =

            grievance.title;





        document.getElementById(

            "trackingId"

        ).textContent =

            "#" + grievance.grievance_id;





        document.getElementById(

            "trackingCategory"

        ).textContent =

            grievance.category ||

            "Not specified";





        document.getElementById(

            "trackingLocation"

        ).textContent =

            grievance.location ||

            "Not specified";





        document.getElementById(

            "trackingPriority"

        ).textContent =

            grievance.priority ||

            "Medium";





        document.getElementById(

            "trackingDescription"

        ).textContent =

            grievance.description;
            // Display the attached grievance photo
const trackingPhotoContainer = document.getElementById(
    "trackingPhotoContainer"
);

if (trackingPhotoContainer) {
    trackingPhotoContainer.innerHTML = grievanceImageHTML(
        grievance.image_path
    );
}





        document.getElementById(

            "trackingStatus"

        ).textContent =

            grievance.status ||

            "Submitted";





        // Update timeline



        updateTimeline(

            grievance.status ||

            "Submitted"

        );





    } catch (error) {



        console.error(

            "Error loading tracked grievance:",

            error

        );





        trackingLoading.style.display =

            "none";





        trackingError.textContent =

            "Unable to connect to the server.";





        trackingError.style.display =

            "block";



    }



}





// ========================================

// UPDATE STATUS TIMELINE

// ========================================
function updateTimeline(currentStatus) {

    const steps = document.querySelectorAll(".timeline-step");
    const lines = document.querySelectorAll(".timeline-line");

    const statuses = [
        "Submitted",
        "Under Review",
        "Assigned",
        "In Progress",
        "Resolved"
    ];

    const rejected = currentStatus === "Rejected";

    // Find the current timeline position
    let currentIndex = statuses.indexOf(currentStatus);

    if (rejected) {
        currentIndex = 3;
    }

    if (currentIndex === -1) {
        currentIndex = 0;
    }

    // Update timeline steps
    steps.forEach(function (step, index) {

        step.classList.remove("active", "completed");

        // Hide Resolved when the grievance is Rejected
        if (rejected && step.dataset.status === "Resolved") {
            step.style.display = "none";
        } else {
            step.style.display = "flex";
        }

        if (rejected && index <= 3) {
            step.classList.add("completed");
        } else if (!rejected && index < currentIndex) {
            step.classList.add("completed");
        } else if (!rejected && index === currentIndex) {
            step.classList.add("active");
        }

    });

    // Update timeline connecting lines
    lines.forEach(function (line, index) {

        line.classList.remove("completed");

        if (rejected && index === 3) {
            line.style.display = "none";
        } else {
            line.style.display = "block";
        }

        if (index < currentIndex) {
            line.classList.add("completed");
        }

    });

    // Display rejection message
    const timelineCard = document.querySelector(".timeline-card");

    let rejectionMessage =
        document.getElementById("trackingRejectionMessage");

    if (rejected) {

        if (!rejectionMessage) {

            rejectionMessage = document.createElement("p");

            rejectionMessage.id = "trackingRejectionMessage";

            rejectionMessage.style.color = "#dc2626";
            rejectionMessage.style.fontWeight = "600";
            rejectionMessage.style.marginTop = "15px";

            timelineCard.appendChild(rejectionMessage);

        }

        rejectionMessage.textContent =
            "This grievance has been rejected. Please contact the concerned department for further information.";

    } else if (rejectionMessage) {

        rejectionMessage.remove();

    }

}



// ========================================

// NOTIFICATIONS PAGE

// ========================================



const notificationsContainer =

    document.getElementById("notificationsContainer");



const notificationsLoading =

    document.getElementById("notificationsLoading");



const noNotifications =

    document.getElementById("noNotifications");





// Only run this code on Notifications page



if (

    notificationsContainer &&

    notificationsLoading &&

    noNotifications

) {



    loadNotifications();



}





async function loadNotifications() {



    const citizenData =

        localStorage.getItem("citizen");





    if (!citizenData) {



        notificationsLoading.textContent =

            "Please login to view notifications.";



        return;



    }





    const citizen =

        JSON.parse(citizenData);





    try {



        const response =

            await fetch(

                `${API_URL}/grievances/notifications/${citizen.citizen_id}`

            );





        const data =

            await response.json();





        notificationsLoading.style.display =

            "none";





        if (!response.ok) {



            notificationsLoading.style.display =

                "block";



            notificationsLoading.textContent =

                data.detail ||

                "Unable to load notifications.";



            return;



        }





        if (

            !data.notifications ||

            data.notifications.length === 0

        ) {



            noNotifications.style.display =

                "block";



            return;



        }





        // Clear old notifications



        notificationsContainer.innerHTML = "";





        // Display notifications



        data.notifications.forEach(

            function (notification) {



                const notificationCard =

                    document.createElement("div");





                notificationCard.className =

                    "notification-card";





                // Add unread class



                if (

                    Number(notification.is_read) === 0

                ) {



                    notificationCard.classList.add(

                        "unread"

                    );



                }





                notificationCard.innerHTML = `



                    <div class="notification-icon">

                        ${

                            Number(notification.is_read) === 0

                                ? "🔔"

                                : "✓"

                        }

                    </div>



                    <div class="notification-content">



                        <h3>

                            ${notification.title}

                        </h3>



                        <p>

                            ${notification.message}

                        </p>



                        <span class="notification-date">

                            ${new Date(

                                notification.created_at

                            ).toLocaleString()}

                        </span>



                        ${

                            Number(notification.is_read) === 0

                                ? `

                                    <span class="notification-status">

                                        Unread

                                    </span>

                                  `

                                : `

                                    <span class="notification-status read">

                                        Read

                                    </span>

                                  `

                        }



                    </div>



                `;





                // Clicking unread notification



                notificationCard.addEventListener(

                    "click",

                    function () {



                        if (

                            Number(notification.is_read) === 1

                        ) {



                            return;



                        }





                        markNotificationAsRead(

                            notification.notification_id,

                            notificationCard,

                            notification

                        );



                    }

                );





                notificationsContainer.appendChild(

                    notificationCard

                );



            }

        );





    } catch (error) {



        console.error(

            "Error loading notifications:",

            error

        );





        notificationsLoading.style.display =

            "block";





        notificationsLoading.textContent =

            "Unable to connect to the server.";



    }



}





// ========================================

// MARK NOTIFICATION AS READ

// ========================================



async function markNotificationAsRead(

    notificationId,

    notificationCard,

    notification

) {



    try {



        const response =

            await fetch(

                `${API_URL}/grievances/notifications/read/${notificationId}`,

                {

                    method: "PUT"

                }

            );





        const data =

            await response.json();





        if (!response.ok) {



            console.error(

                "Unable to mark notification as read:",

                data

            );



            return;



        }





        // Update notification locally



        notification.is_read = 1;





        // Remove unread styling



        notificationCard.classList.remove(

            "unread"

        );





        // Change icon



        const icon =

            notificationCard.querySelector(

                ".notification-icon"

            );





        if (icon) {



            icon.textContent = "✓";



        }





        // Change status



        const status =

            notificationCard.querySelector(

                ".notification-status"

            );





        if (status) {



            status.textContent = "Read";



            status.classList.add("read");



        }





        // Update dashboard notification count



        updateDashboardNotificationCount();





    } catch (error) {



        console.error(

            "Error marking notification as read:",

            error

        );



    }



}





// ========================================

// UPDATE DASHBOARD NOTIFICATION COUNT

// ========================================



async function updateDashboardNotificationCount() {



    const dashboardNotificationElement =

        document.getElementById(

            "notifications"

        );





    if (!dashboardNotificationElement) {



        return;



    }





    const citizenData =

        localStorage.getItem("citizen");





    if (!citizenData) {



        return;



    }





    const citizen =

        JSON.parse(citizenData);





    try {



        const response =

            await fetch(

                `${API_URL}/grievances/notifications/${citizen.citizen_id}`

            );





        const data =

            await response.json();





        if (!response.ok) {



            return;



        }





        // Count unread notifications



        const unreadCount =

            data.notifications.filter(

                function (notification) {



                    return Number(

                        notification.is_read

                    ) === 0;



                }

            ).length;





        dashboardNotificationElement.textContent =

            unreadCount;





    } catch (error) {



        console.error(

            "Error updating notification count:",

            error

        );



    }



}



// =========================================================

// PHOTO GPS / EXIF LOCATION DETECTION

// =========================================================



const grievanceImage =

    document.getElementById("grievanceImage");



const imagePreviewContainer =

    document.getElementById("imagePreviewContainer");



const imagePreview =

    document.getElementById("imagePreview");



const removeImageButton =

    document.getElementById("removeImageButton");



const grievanceLocation =

    document.getElementById("grievanceLocation");



const locationMessage =

    document.getElementById("locationMessage");





if (grievanceImage) {



    grievanceImage.addEventListener(

        "change",

        async function () {



            const file =

                grievanceImage.files[0];



            if (!file) {

                return;

            }





            // =============================================

            // SHOW PHOTO PREVIEW

            // =============================================



            const imageURL =

                URL.createObjectURL(file);



            if (imagePreview) {



                imagePreview.src =

                    imageURL;



            }



            if (imagePreviewContainer) {



                imagePreviewContainer.style.display =

                    "block";



            }





            // =============================================

            // SHOW INITIAL MESSAGE

            // =============================================



            if (locationMessage) {



                locationMessage.innerHTML =

                    "🔍 Checking photo for GPS location...";



                locationMessage.style.color =

                    "#64748b";



            }





            // =============================================

            // CHECK EXIF LIBRARY

            // =============================================



            if (

                typeof exifr ===

                "undefined"

            ) {



                console.error(

                    "EXIF library not loaded."

                );



                if (locationMessage) {



                    locationMessage.innerHTML =

                        "⚠️ Photo location detection is unavailable.";



                    locationMessage.style.color =

                        "#b45309";



                }



                return;



            }





            try {



                console.log(

                    "Checking photo:",

                    file.name

                );





                // =============================================

                // READ GPS

                // =============================================



                const gps =

                    await exifr.gps(file);





                console.log(

                    "GPS RESULT:",

                    gps

                );





                // =============================================

                // GPS FOUND

                // =============================================



                if (

                    gps &&

                    gps.latitude !== undefined &&

                    gps.longitude !== undefined

                ) {



                    const latitude =

                        gps.latitude;



                    const longitude =

                        gps.longitude;





                    console.log(

                        "Latitude:",

                        latitude

                    );



                    console.log(

                        "Longitude:",

                        longitude

                    );





                    if (locationMessage) {



                        locationMessage.innerHTML =

                            "✓ GPS location found in photo. Finding address...";



                        locationMessage.style.color =

                            "#15803d";



                    }





                    await convertCoordinatesToAddress(

                        latitude,

                        longitude

                    );



                }





                // =============================================

                // GPS NOT FOUND

                // =============================================



                else {



                    console.log(

                        "No GPS metadata found in this photo."

                    );





                    if (locationMessage) {



                        locationMessage.innerHTML =

                            "ⓘ This photo does not contain GPS information. You can use <strong>Use My Location</strong> or enter the location manually.";



                        locationMessage.style.color =

                            "#64748b";



                    }



                }





            } catch (error) {



                console.error(

                    "GPS extraction error:",

                    error

                );





                if (locationMessage) {



                    locationMessage.innerHTML =

                        "ⓘ GPS information could not be read from this photo.";



                    locationMessage.style.color =

                        "#64748b";



                }



            }



        }

    );



}





// =========================================================

// CONVERT GPS COORDINATES TO ADDRESS

// =========================================================



async function convertCoordinatesToAddress(

    latitude,

    longitude

) {



    try {



        const response =

            await fetch(

                `https\://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${latitude}&lon=${longitude}`

            );





        if (!response.ok) {



            throw new Error(

                "Reverse geocoding failed."

            );



        }





        const data =

            await response.json();





        console.log(

            "ADDRESS RESULT:",

            data

        );





        if (

            data &&

            data.display_name

        ) {



            if (grievanceLocation) {



                grievanceLocation.value =

                    data.display_name;



            }





            if (locationMessage) {



                locationMessage.innerHTML =

                    "✓ Location automatically detected from photo";



                locationMessage.style.color =

                    "#15803d";



            }



        }



    } catch (error) {



        console.error(

            "Address lookup failed:",

            error

        );





        // Keep coordinates if address lookup fails



        if (grievanceLocation) {



            grievanceLocation.value =

                `${latitude}, ${longitude}`;



        }





        if (locationMessage) {



            locationMessage.innerHTML =

                "✓ GPS location detected from photo";



            locationMessage.style.color =

                "#15803d";



        }



    }



}





// =========================================================

// REMOVE PHOTO

// =========================================================



if (removeImageButton) {



    removeImageButton.addEventListener(

        "click",

        function () {



            grievanceImage.value =

                "";



            imagePreview.src =

                "";



            imagePreviewContainer.style.display =

                "none";





            if (locationMessage) {



                locationMessage.innerHTML =

                    "";



            }



        }

    );



}





// =========================================================

// PHOTO SELECTED

// =========================================================



if (grievanceImage) {



    grievanceImage.addEventListener(

        "change",

        async function () {



            const file =

                grievanceImage.files[0];





            // No file selected



            if (!file) {



                return;



            }





            // =================================================

            // SHOW IMAGE PREVIEW

            // =================================================



            const imageURL =

                URL.createObjectURL(file);





            imagePreview.src =

                imageURL;





            imagePreviewContainer.style.display =

                "block";





            // =================================================

            // SHOW GPS CHECKING MESSAGE

            // =================================================



            if (locationMessage) {



                locationMessage.textContent =

                    "🔍 Checking the photo for location information...";



                locationMessage.style.color =

                    "#64748b";



            }





            // =================================================

            // CHECK WHETHER EXIF LIBRARY IS AVAILABLE

            // =================================================



            if (

                typeof exifr ===

                "undefined"

            ) {



                console.error(

                    "EXIF library could not be loaded."

                );





                if (locationMessage) {



                    locationMessage.textContent =

                        "Photo selected. Location information could not be checked.";



                }



                return;



            }





            try {



                // =================================================

                // READ GPS DATA FROM PHOTO

                // =================================================



                const gps =

                    await exifr.gps(file);





                console.log(

                    "Photo GPS information:",

                    gps

                );





                // =================================================

                // GPS FOUND

                // =================================================



                if (

                    gps &&

                    gps.latitude !== undefined &&

                    gps.longitude !== undefined

                ) {



                    const latitude =

                        gps.latitude;



                    const longitude =

                        gps.longitude;





                    console.log(

                        "Latitude:",

                        latitude

                    );



                    console.log(

                        "Longitude:",

                        longitude

                    );





                    // =================================================

                    // SHOW COORDINATES IN LOCATION FIELD

                    // =================================================



                    if (grievanceLocation) {



                        grievanceLocation.value =

                            `${latitude}, ${longitude}`;



                    }





                    // =================================================

                    // SHOW SUCCESS MESSAGE

                    // =================================================



                    if (locationMessage) {



                        locationMessage.innerHTML =

                            "✓ Location detected from photo";



                        locationMessage.style.color =

                            "#15803d";



                    }





                    // =================================================

                    // GET READABLE ADDRESS

                    // =================================================



                    await convertCoordinatesToAddress(

                        latitude,

                        longitude

                    );





                }



                // =================================================

                // NO GPS FOUND

                // =================================================



                else {



                    console.log(

                        "No GPS information found in photo."

                    );





                    if (locationMessage) {



                        locationMessage.innerHTML =

                            "ⓘ This photo does not contain GPS information. You can use <strong>Use My Location</strong> or enter the location manually.";



                        locationMessage.style.color =

                            "#64748b";



                    }



                }





            } catch (error) {



                console.error(

                    "Error reading photo GPS:",

                    error

                );





                if (locationMessage) {



                    locationMessage.textContent =

                        "ⓘ This photo does not contain readable GPS information.";



                    locationMessage.style.color =

                        "#64748b";



                }



            }



        }

    );



}





// =========================================================

// CONVERT GPS COORDINATES TO ADDRESS

// =========================================================



async function convertCoordinatesToAddress(

    latitude,

    longitude

) {



    if (!grievanceLocation) {



        return;



    }





    try {



        /*

            We use OpenStreetMap's

            Nominatim reverse-geocoding service.



            Coordinates

                ↓

            Readable address

        */



        const response =

            await fetch(

                `https\://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${latitude}&lon=${longitude}`

            );





        if (!response.ok) {



            throw new Error(

                "Unable to find address."

            );



        }





        const data =

            await response.json();





        console.log(

            "Address information:",

            data

        );





        if (

            data &&

            data.display_name

        ) {



            grievanceLocation.value =

                data.display_name;





            if (locationMessage) {



                locationMessage.innerHTML =

                    "✓ Location automatically detected from photo";



                locationMessage.style.color =

                    "#15803d";



            }



        }





    } catch (error) {



        console.error(

            "Reverse geocoding error:",

            error

        );





        /*

            GPS was found, but address conversion

            failed.



            Keep the coordinates instead.

        */



        grievanceLocation.value =

            `${latitude}, ${longitude}`;





        if (locationMessage) {



            locationMessage.innerHTML =

                "✓ GPS location detected from photo";



            locationMessage.style.color =

                "#15803d";



        }



    }



}





// =========================================================

// REMOVE PHOTO

// =========================================================



if (removeImageButton) {



    removeImageButton.addEventListener(

        "click",

        function () {



            // Clear selected file



            grievanceImage.value =

                "";





            // Remove preview



            imagePreview.src =

                "";





            imagePreviewContainer.style.display =

                "none";





            // Clear location message



            if (locationMessage) {



                locationMessage.textContent =

                    "";



            }



        }

    );
}
// ========================================
// USE MY LOCATION BUTTON
// ========================================

const locationButton = document.getElementById("locationButton");

if (locationButton) {
    locationButton.addEventListener("click", function () {

        // Check whether the browser supports GPS location
        if (!navigator.geolocation) {
            if (locationMessage) {
                locationMessage.textContent =
                    "Your browser does not support location detection.";
                locationMessage.style.color = "red";
            }
            return;
        }

        // Show a loading message
        locationButton.disabled = true;
        locationButton.textContent = "📍 Detecting Location...";

        if (locationMessage) {
            locationMessage.textContent =
                "Please allow location access when your browser asks.";
            locationMessage.style.color = "#64748b";
        }

        // Request the user's current location
        navigator.geolocation.getCurrentPosition(
            async function (position) {

                const latitude = position.coords.latitude;
                const longitude = position.coords.longitude;

                // Convert coordinates into a readable address
                await convertCoordinatesToAddress(latitude, longitude);

                locationButton.disabled = false;
                locationButton.textContent = "📍 Use My Location";

            },

            function (error) {

                let errorMessage =
                    "Unable to detect your location. Please enter it manually.";

                if (error.code === error.PERMISSION_DENIED) {
                    errorMessage =
                        "Location permission was denied. Allow location access in your browser settings.";
                } else if (error.code === error.POSITION_UNAVAILABLE) {
                    errorMessage =
                        "Your location is currently unavailable. Please try again.";
                } else if (error.code === error.TIMEOUT) {
                    errorMessage =
                        "Location detection timed out. Please try again.";
                }

                if (locationMessage) {
                    locationMessage.textContent = errorMessage;
                    locationMessage.style.color = "#dc2626";
                }

                locationButton.disabled = false;
                locationButton.textContent = "📍 Use My Location";

            },

            {
                enableHighAccuracy: true,
                timeout: 15000,
                maximumAge: 0
            }
        );
    });
}
// ========================================
// GRIEVANCE PHOTO LIGHTBOX
// ========================================

function openGrievancePhoto(imageURL) {
    // Create the lightbox only when a photo is opened.
    let lightbox = document.getElementById("grievancePhotoLightbox");

    if (!lightbox) {
        lightbox = document.createElement("div");
        lightbox.id = "grievancePhotoLightbox";
        lightbox.className = "grievance-photo-lightbox";

        lightbox.innerHTML = `
            <button
                type="button"
                class="grievance-lightbox-close"
                aria-label="Close enlarged photo"
            >
                &times;
            </button>

            <div class="grievance-lightbox-content">
                <img
                    class="grievance-lightbox-image"
                    alt="Enlarged grievance attachment"
                >

                <p class="grievance-lightbox-caption">
                    Grievance attachment
                </p>
            </div>
        `;

        document.body.appendChild(lightbox);

        // Close using the close button.
        lightbox
            .querySelector(".grievance-lightbox-close")
            .addEventListener("click", closeGrievancePhoto);

        // Close by clicking the dark background.
        lightbox.addEventListener("click", function (event) {
            if (event.target === lightbox) {
                closeGrievancePhoto();
            }
        });
    }

    // Display the selected image.
    const enlargedImage = lightbox.querySelector(
        ".grievance-lightbox-image"
    );

    enlargedImage.src = imageURL;

    lightbox.classList.add("active");
    document.body.classList.add("photo-lightbox-open");

    lightbox.querySelector(".grievance-lightbox-close").focus();
}

function closeGrievancePhoto() {
    const lightbox = document.getElementById(
        "grievancePhotoLightbox"
    );

    if (lightbox) {
        lightbox.classList.remove("active");
    }

    document.body.classList.remove("photo-lightbox-open");
}

// Listen for clicks on photo previews.
// This works even when grievance cards are added dynamically.
document.addEventListener("click", function (event) {
    const preview = event.target.closest(
        ".grievance-photo-preview"
    );

    if (!preview) {
        return;
    }

    const imageURL = preview.dataset.photoUrl;

    if (imageURL) {
        openGrievancePhoto(imageURL);
    }
});

// Close the enlarged photo using the Escape key.
document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
        closeGrievancePhoto();
    }
});