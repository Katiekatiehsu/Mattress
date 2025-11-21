const productList = document.querySelector('.productWrap');
const productSelect = document.querySelector('.productSelect');
const cartList = document.querySelector('.shoppingCart-tableList');


let productData = [];
let cartData = [];

function init() {
    getProductList();
    getCartList()
}
init();

function getProductList() {
    axios.get(`https://livejs-api.hexschool.io/api/livejs/v1/customer/${api_path}/products`)
        .then(function (response) {
            productData = response.data.products;
            renderProcuctList();
        })
}
// 組字串函式
function combineProductHTMLItem(item) {
    return `<li class="productCard">
                <h4 class="productType">新品</h4>
                <img src="${item.images}"
                    alt="">
                <a href="#" class="addCardBtn" data-id="${item.id}">加入購物車</a>
                <h3>${item.title}</h3>
                <del class="originPrice">NT$${item.origin_price.toLocaleString()}</del>
                <p class="nowPrice">NT$${item.price.toLocaleString()}</p>
            </li>`;
}
function renderProcuctList() {
    let str = '';
    productData.forEach(function (item) {
        str += combineProductHTMLItem(item);
    })
    productList.innerHTML = str;
}
// 下拉式選單篩選
productSelect.addEventListener('change', function (e) {
    const category = e.target.value;
    if (category == "全部") {
        renderProcuctList();
        return;
    }
    let str = "";
    productData.forEach(function (item) {
        if (item.category == category) {
            str += combineProductHTMLItem(item);
        }
    })
    productList.innerHTML = str;
})
//加入購物車
productList.addEventListener('click', function (e) {
    e.preventDefault();

    let addCartClass = e.target.getAttribute("class");
    if (addCartClass !== "addCardBtn") {
        return;
    }
    let productId = e.target.getAttribute('data-id');
    console.log(productId);

    let numCheck = 1;

    cartData.forEach(function (item) {
        if (item.product.id === productId) {
            numCheck = item.quantity += 1;
        }
        console.log(numCheck);
    })

    axios.post(`https://livejs-api.hexschool.io/api/livejs/v1/customer/${api_path}/carts`, {
        "data": {
            "productId": productId,
            "quantity": numCheck
        }
    }).then(function (response) {
        console.log(response);
        alert("加入購物車成功!");
        getCartList();
    })
})


//取得購物車列表
function getCartList() {
    axios.get(`https://livejs-api.hexschool.io/api/livejs/v1/customer/${api_path}/carts`)
        .then(function (response) {
            document.querySelector(".js-total").textContent = response.data.finalTotal.toLocaleString();
            cartData = response.data.carts;
            let str = '';
            cartData.forEach(function (item) {
                str += `<tr>
                        <td>
                            <div class="cardItem-title">
                                <img src="${item.product.images}"
                                    alt="">
                                <p>${item.product.title}</p>
                            </div>
                        </td>
                        <td>NT$${item.product.price.toLocaleString()}</td>
                        <td>${item.quantity}</td>
                        <td>NT$${(item.product.price * item.quantity).toLocaleString()}</td>
                        <td class="discardBtn">
                            <a href="#" class="material-icons" data-id="${item.id}">
                                clear
                            </a>
                        </td>
                    </tr>`;
            });

            cartList.innerHTML = str;
        })
}

//監聽購物車>刪除

cartList.addEventListener('click', function (e) {
    e.preventDefault();
    const cartId = e.target.getAttribute('data-id');
    if (cartId == null) {
        return;
    }
    console.log(cartId);
    axios.delete(`https://livejs-api.hexschool.io/api/livejs/v1/customer/${api_path}/carts/${cartId}`)
        .then(function (response) {
            alert("刪除");
            getCartList();
        })
})

//刪除全部購物車
const discardAllBtn = document.querySelector('.discardAllBtn');

discardAllBtn.addEventListener("click", function (e) {
    e.preventDefault();
    axios.delete(`https://livejs-api.hexschool.io/api/livejs/v1/customer/${api_path}/carts`)
        .then(function (response) {
            alert("刪除所有品項");
            getCartList();
        })
        .catch(function (response) {
            alert("購物車已清空，無法刪除");
        })
})


//送出訂單
const orderInfoBtn = document.querySelector(".orderInfo-btn");

orderInfoBtn.addEventListener("click", function (e) {
    e.preventDefault();
    if (cartData.length == 0) {
        alert("請加入購物車");
        return;
    }
    const customerName = document.querySelector('#customerName').value;
    const customerPhone = document.querySelector('#customerPhone').value;
    const customerEmail = document.querySelector('#customerEmail').value;
    const customerAddress = document.querySelector('#customerAddress').value;
    const tradeWay = document.querySelector('#tradeWay').value;
    if (customerName == "" || customerPhone == "" || customerEmail == "" || customerAddress == "" || tradeWay == "") {
        alert("請輸入訂單資訊");
        return;
    }
    axios.post(`https://livejs-api.hexschool.io/api/livejs/v1/customer/${api_path}/orders`, {
        "data": {
            "user": {
                "name": customerName,
                "tel": customerPhone,
                "email": customerEmail,
                "address": customerAddress,
                "payment": tradeWay
            }
        }
    }).then(function(response){
        alert("訂單新增成功");
        document.querySelector('#customerName').value = '';
        document.querySelector('#customerPhone').value = '';
        document.querySelector('#customerEmail').value = '';
        document.querySelector('#customerAddress').value = '';
        document.querySelector('#tradeWay').value = 'ATM';
        getCartList();
    })

})



