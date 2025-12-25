function $(query) { return Array.from(document.querySelectorAll(query)); }


//let products = localStorage.bzProducts ? JSON.parse(localStorage.bzProducts) : [];

let products = [];

let editMode = "create"
let temp; // we use this variable for access too update chain


let total = $("#total")[0];



//* calculate the total
$("#inputs > div input").forEach(function (inp) {

    inp.addEventListener("input", function () {
        total.textContent = +$("#price")[0].value + +$("#taxes")[0].value - ( +$("#discount")[0].value + +$("#ads")[0].value );
        if (+total.textContent > 0){
            total.parentNode.classList.add("success");
        } else {
            total.parentNode.classList.remove("success");
        }
    });

});


//* set Event for main button
$("#mainButton")[0].onclick = function(){

    let isValid = true;
    for (const inp of [$("#name")[0], $("#price")[0], $("#category")[0]]) {

        if (!inp.value.trim()) {

            isValid = false
            inp.focus();
            break;

        }

    }

    if (isValid) {

        if (editMode === "create"){

            if(+$("#count")[0].value > 100) return alert("count is too big");

            if(+$("#count")[0].value < 1) $("#count")[0].value = 1;


            const pro = {
                count: +$("#count")[0].value,
                id: products.length + 1,
                name: $("#name")[0].value.trim(),   
                price: +$("#price")[0].value,   
                discount: +$("#discount")[0].value,   
                taxes: +$("#taxes")[0].value,   
                ads: +$("#ads")[0].value, 
                category: $("#category")[0].value.trim(),
                total: +$("#total")[0].innerText,
            };

            pro.__proto__.constructor = function Product(){}; //! this line is not required
                
            (async function(){

                const res = await fetch("./products.php", {
                    method: "POST",
                    body: JSON.stringify(pro)
                });
                const msg = await res.json();

                if (!msg.is_success){
                            
                    console.log(msg.message);

                }
                
                await showProducts();

            })();
            
            clearInputs();

        } else {

            const product = {
                id: temp,
                name: $("#name")[0].value.trim(),   
                price: +$("#price")[0].value,   
                discount: +$("#discount")[0].value,   
                taxes: +$("#taxes")[0].value,   
                ads: +$("#ads")[0].value, 
                category: $("#category")[0].value.trim(),
                total: +$("#total")[0].innerText,
            };

            (async function(){

                const res = await fetch("./products.php", {
                    method: "PUT",
                    body: JSON.stringify(product)
                });
                const msg = await res.json();

                if (!msg.is_success){
                            
                    console.warn(msg.message);

                }
                
                await showProducts();

            })();

            $("#count")[0].style.display = "block";
            
            $("#deleteAll")[0].classList.remove("disabled");

            editMode = "create";

            $("#mainButton")[0].innerText = "Add product";
            $("#mainButton")[0].style.backgroundColor = "#6600ff";

            clearInputs();

        }

    }


}


$("#deleteAll")[0].onclick = async function() {

    if(editMode=="create"){
    
        const res = await fetch("./products.php", { method: "DELETEALL" });
        const msg = await res.json();
        if (!msg.is_success) console.warn(msg.message);
        await showProducts();


    }

}



function clearInputs(){

    $("#inputs input").forEach(inp => {

        inp.value = "";

    })
    total.innerText = "0";
     total.parentNode.classList.remove("success");

}


async function showProducts(){

        try {

            const res = await fetch("./products.php");
            const data = await res.json();
            products = data;

        } catch(err) {

            // alert("couldn't get products, if you want reload the page press ok");
            // location.reload();
            console.log("invalid data from server-side");
            console.log(err);

        }


        let htmlContent = "";
        $("#table tbody")[0].innerHTML = "";
        for (let i=0;i<products.length;i++) {

            const product = products[i];
            htmlContent += `
                <tr>

                    <td>${i+1}</td>
                    <td>${product[1]}</td>
                    <td>${product[7]}</td>
                    <td>${product[2]}</td>
                    <td>${product[3]}</td>
                    <td>${product[4]}</td>
                    <td>${product[5]}</td>
                    <td>${product[6]}</td>
                    <td><button class="update" onclick="updateProduct(${product[0]}, this.parentNode.parentNode)">Update</button></td>
                    <td><button class="delete" onclick="deleteProduct(${product[0]}, ${i})">Delete</button></td>

                </tr>
            `

        }


        $("#table tbody")[0].innerHTML = htmlContent;

        $("#deleteAll")[0].innerText = `Delete All(${products.length})`;



}

function updateProduct(productId, htmlRow) {


    //* fill inputs using product details
    $("#name")[0].value = htmlRow.children[1].innerText;
    $("#price")[0].value = htmlRow.children[3].innerText;
    $("#discount")[0].value = htmlRow.children[4].innerText;
    $("#taxes")[0].value = htmlRow.children[5].innerText;
    $("#ads")[0].value = htmlRow.children[6].innerText;
    $("#category")[0].value = htmlRow.children[2].innerText;
    total.innerText = htmlRow.children[7].innerText;
    +total.innerText>0 ? total.parentNode.classList.add("success") : total.parentNode.classList.remove("success");

    //* change style and text of main button
    $("#mainButton")[0].innerText = "Update product";
    $("#mainButton")[0].style.backgroundColor = "#007e11";

    //* hide the count input
    $("#count")[0].style.display = "none";

    //* change edit mode to update
    editMode = "update";

    //* set poroduct id to value of temp variable
    temp = productId;

    //* set deleteAll button to disabled
    $("#deleteAll")[0].classList.add("disabled");


    //* remove class "selected" from last htmlElement selected if user click in update another update button
    if($("#table tbody tr.selected")[0]){
        $("#table tbody tr.selected")[0].lastElementChild.firstElementChild.classList.remove("disabled");
        Array.from($("#table tbody tr.selected")[0].children).at(-2).firstElementChild.classList.remove("disabled");
        $("#table tbody tr.selected")[0].classList.remove("selected");
    }
    //* add class "selected" to htmlElement for change his styles and styles of buttons inside him
    htmlRow.classList.add("selected");
    htmlRow.lastElementChild.firstElementChild.classList.add("disabled");
    Array.from(htmlRow.children).at(-2).firstElementChild.classList.add("disabled");

    //* scroll To up
    scroll({
        left: 0,
        top: 0,
        behavior: "smooth"
    });

}


function deleteProduct(productId, rowIndex) {

    if (!$("#table tbody tr")[rowIndex].classList.contains("selected")){
        fetch("./products.php", {
            method: "DELETE",
            body: productId.toString()
        })
            .then(res => res.json())
            .then(responce => {
                if (!responce.is_success){
                    alert(responce.msg);
                } else {
                    showProducts();
                }
            })
            .catch(error => {
                alert(error);
            })

    }
    
}


function search(searchMoodNumber) {

        let htmlContent = "";
        $("#table tbody")[0].innerHTML = "";
        for (let i=0;i<products.length;i++) {

            const product = products[i]
            if (product[searchMoodNumber].toLowerCase().includes($("#search")[0].value.trim().toLowerCase())) {

                htmlContent += `
                    <tr>

                        <td>${i+1}</td>
                        <td>${product[1]}</td>
                        <td>${product[7]}</td>
                        <td>${product[2]}</td>
                        <td>${product[3]}</td>
                        <td>${product[4]}</td>
                        <td>${product[5]}</td>
                        <td>${product[6]}</td>
                        <td><button class="update" onclick="updateProduct(${product[0]}, this.parentNode.parentNode)">Update</button></td>
                        <td><button class="delete" onclick="deleteProduct(${product[0]})">Delete</button></td>

                    </tr>
                `
            }

        }

        $("#table tbody")[0].innerHTML = htmlContent;

}

//* show/hide scroll to up button
document.addEventListener("scroll", function() {
    if (scrollY > 400) {
        $("#scrollToUp")[0].classList.remove("hide");
    } else {
        $("#scrollToUp")[0].classList.add("hide");
    }
});


onload = showProducts;