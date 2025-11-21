



let orderData = [];
const orderList = document.querySelector('.js-orderList');


function init() {
    getOrderList();
}
init();

//圖表renderC3
function renderC3(){

    //物件資料收集
    let total={};
    orderData.forEach(function(item){
        item.products.forEach(function(productItem){
            if(total[productItem.category]==undefined){
                total[productItem.category]= productItem.price*productItem.quantity;
            }else{
                total[productItem.category] += productItem.price*productItem.quantity;
            }
        })
    })

    //做出資料關聯
    let categoryAry = Object.keys(total);

    let newData =[];
    categoryAry.forEach(function(item){
        let ary =[];
        ary.push(item);
        ary.push(total[item]);
        newData.push(ary);
    })



let chart = c3.generate({
    bindto: '#chart', // HTML 元素綁定
    data: {
        type: "pie",
        columns: newData,
        colors: {
            "Louvre 雙人床架": "#DACBFF",
            "Antony 雙人床架": "#9D7FEA",
            "Anty 雙人床架": "#5434A7",
            "其他": "#301E5F",
        }
    },
});
}

//renderC3-lv2
function renderC3Lv2(){
    //資料收集
    let obj={};
    orderData.forEach(function(item){
        item.products.forEach(function(productItem){
            if(obj[productItem.title]===undefined){
                obj[productItem.title]= productItem.quantity * productItem.price ;
            }else{
                obj[productItem.title] += productItem.quantity * productItem.price;
            }
        })
    });
    console.log(obj);
    
}
renderC3Lv2();



function getOrderList() {
    axios.get(`https://livejs-api.hexschool.io/api/livejs/v1/admin/${api_path}/orders`, {
        headers: {
            'Authorization': token,
        }
    })
        .then(function (response) {
            orderData = response.data.orders;

            //訂單字串
            let str = '';
            orderData.forEach(function (item) {
                //組時間字串
                const thisStamp = new Date(item.createdAt*1000);
                const orderTime = `${thisStamp.getFullYear()}/${thisStamp.getMonth()+1}/${thisStamp.getDate()}`

                //組產品字串
                let productStr = '';
                item.products.forEach(function (productItem) {
                    productStr += `<p>${productItem.title} X ${productItem.quantity}</p>`
                })
                //判斷訂單狀態，組訂單字串
                let orderStatus = '';
                if (item.paid == true) {
                    orderStatus = '已處理';
                } else {
                    orderStatus = '未處理';
                }

                str += `<tr>
                        <td>${item.id}</td>
                        <td>
                            <p>${item.user.name}</p>
                            <p>${item.user.tel}</p>
                        </td>
                        <td>${item.user.address}</td>
                        <td>${item.user.email}</td>
                        <td>
                            ${productStr}
                        </td>
                        <td>${orderTime}</td>
                        <td class="js-orderStatus">
                            <a href="#" class="orderStatus" data-status="${item.paid}" data-id="${item.id}">${orderStatus}</a>
                        </td>
                        <td>
                            <input type="button" class="delSingleOrder-Btn js-orderDelete" data-id="${item.id}" value="刪除">
                        </td>
                    </tr>`;
            })
            orderList.innerHTML = str;
            renderC3();
        })
}

//刪除

orderList.addEventListener('click', function (e) {
    e.preventDefault();

    const targetClass = e.target.getAttribute("class");
    let id = e.target.getAttribute('data-id');

    //刪除按鈕
    if (targetClass == "delSingleOrder-Btn js-orderDelete") {
        deleteOrder(id);
        return;
    }
    //訂單狀態按鈕
    if (targetClass == "orderStatus") {
        let status = e.target.getAttribute('data-status');
        changeOrderStatus(status, id);
        return;

    }
})

//更新訂單狀態
function changeOrderStatus(status, id) {

    let newStatus = "";
    if (status == true) {
        newStatus = false;
    } else {
        newStatus = true;
    }


    axios.put(`https://livejs-api.hexschool.io/api/livejs/v1/admin/${api_path}/orders`,
        {
            "data": {
                "id": id,
                "paid": true
            },
        }, {
        headers: {
            'Authorization': token,
        }
    })
        .then(function (response) {
            alert("修改成功");
            getOrderList();

        })

}

//刪除單筆訂單
function deleteOrder(id) {

    axios.delete(`https://livejs-api.hexschool.io/api/livejs/v1/admin/${api_path}/orders/${id}`, {
        headers: {
            'Authorization': token,
        }
    })
        .then(function(response){
            alert("刪除成功");
            getOrderList();
        })
}

//刪除全部訂單
const discardAllBtn = document.querySelector('.discardAllBtn');
discardAllBtn.addEventListener('click', function (e) {
    e.preventDefault();
    axios.delete(`https://livejs-api.hexschool.io/api/livejs/v1/admin/${api_path}/orders`, {
        headers: {
            'Authorization': token,
        }
    })
    .then(function (response) {
        alert("刪除成功");
        getOrderList();
    })

});
