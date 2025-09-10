// 在微信浏览网页时，检测swipArea的手指滑动方向

//const eventLog = document.getElementById("eventLog");
const isWechat = /MicroMessenger/i.test(navigator.userAgent);

let startX,
  startY,
  isTouching = false;
let touchTimer = null;

// 处理滑动结束逻辑
function handleTouchEnd(startX, startY, endX, endY) {
  const diffY = endY - startY;
  const diffX = endX - startX;

  if (Math.abs(diffY) > 30 && Math.abs(diffY) > Math.abs(diffX) * 2) {
    if(touchDirectionHandlerFunc)touchDirectionHandlerFunc(diffY > 0 ? 3 : 1);
  } else if (Math.abs(diffX) > 30 && Math.abs(diffX) > Math.abs(diffY) * 2) {
    if(touchDirectionHandlerFunc)touchDirectionHandlerFunc(diffX > 0 ? 2 : 4);
  } else {
    //touchDirection("滑动距离不足");
  }
}
var touchDirectionHandlerFunc = null;
// {window.game.scene.keys["TetrisScene"].rotateTetromino();});
// >{window.game.scene.keys["TetrisScene"].moveTetromino(0, 1);});
// > {window.game.scene.keys["TetrisScene"].moveTetromino(-1, 0);});
// => { window.game.scene.keys["TetrisScene"].moveTetromino(1, 0);});
// 1: 上， 2：右，3：下，4：左
// function touchDirection(dir) {
//   //eventLog.textContent = text;
//   if (dir == 1) {
//     window.game.scene.keys["TetrisScene"].handleInput({code:'ArrowUp'});
   
//   } else if (dir == 2) {
//     window.game.scene.keys["TetrisScene"].handleInput({code:'ArrowRight'});
    
//   } else if (dir == 3) {
//     window.game.scene.keys["TetrisScene"].handleInput({code:'ArrowDown'});
    
//   } else if (dir == 4) {
//     window.game.scene.keys["TetrisScene"].handleInput({code:'ArrowLeft'});
    
//   }
//    changeColor(dir);
//   //console.log(dir);
// }



function initTouchDirection(areaId, handle) {
  touchDirectionHandlerFunc = handle;
  const swipeArea = document.getElementById(areaId);
  console.log("init touch direction");
  // 触摸开始：记录状态并启动超时保护
  swipeArea.addEventListener(
    "touchstart",
    (e) => {
      e.preventDefault();
      
      const touch = e.touches[0];
      startX = touch.clientX;
      startY = touch.clientY;
      isTouching = true;
      //updateLog("触发 touchstart");

      // 超时保护：若500ms内未触发touchend，强制处理（应对微信拦截）
      clearTimeout(touchTimer);
      touchTimer = setTimeout(() => {
        if (isTouching) {
          //updateLog("超时保护：模拟 touchend");
          handleTouchEnd(
            startX,
            startY,
            e.touches[0].clientX,
            e.touches[0].clientY
          );
          isTouching = false;
        }
      }, 500);
    },
    { passive: true }
  );

  // 触摸移动：精准控制默认行为
  swipeArea.addEventListener(
    "touchmove",
    (e) => {
      if (!isWechat) return;
      e.preventDefault();

      // const touch = e.touches[0];
      // const diffY = touch.clientY - startY;
      // const diffX = touch.clientX - startX;

      // // 关键逻辑：仅在"纯下滑"且在页面顶部时阻止微信默认行为
      // // 避免影响正常滚动需求
      // if (
      //   Math.abs(diffY) > Math.abs(diffX) * 2 && // 主要是垂直滑动
      //   diffY > 10 && // 确实是下滑
      //   window.scrollY <= 0 // 页面处于顶部（可能触发微信下拉刷新）
      // ) {
        e.preventDefault(); // 阻止微信拦截事件
      // }
    },
    { passive: false }
  ); // 必须为false才能调用preventDefault

  // 触摸结束：正常处理
  swipeArea.addEventListener(
    "touchend",
    (e) => {
      if (!isTouching) return;
      e.preventDefault();

      clearTimeout(touchTimer); // 清除超时保护
      const touch = e.changedTouches[0];
      // updateLog("触发 touchend");
      handleTouchEnd(startX, startY, touch.clientX, touch.clientY);
      isTouching = false;
    },
    { passive: true }
  );

  // 触摸取消：应对事件被强制中断的情况（微信特有）
  swipeArea.addEventListener(
    "touchcancel",
    (e) => {
      if (!isTouching) return;
      e.preventDefault();

      clearTimeout(touchTimer);
      const touch = e.changedTouches[0];
      // updateLog("触发 touchcancel（微信可能拦截了事件）");
      handleTouchEnd(startX, startY, touch.clientX, touch.clientY);
      isTouching = false;
    },
    { passive: true }
  );
}

