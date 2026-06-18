const 글자상자 = document.querySelector('.글자상자');
const 가리기버튼 = document.querySelector('.글자가리기');
const 지우기버튼 = document.querySelector('.가린부분지우기');

let isHidingMode = false;
let isDeleteMode = false;

// 1. 가리기 버튼 클릭 시
가리기버튼.addEventListener('click', function() {
  isHidingMode = !isHidingMode;
  isDeleteMode = false; 
  
  지우기버튼.classList.remove('active'); // 상대방 불 끄기

  if (isHidingMode) {
    this.classList.add('active');    // 💡 켜지면 진한 초록 + 그림자 적용
  } else {
    this.classList.remove('active'); // 💡 꺼지면 원래대로
  }
});

// 2. 가린 부분 삭제 버튼 클릭 시
지우기버튼.addEventListener('click', function() {
  isDeleteMode = !isDeleteMode;
  isHidingMode = false; 
  
  가리기버튼.classList.remove('active'); // 상대방 불 끄기

  if (isDeleteMode) {
    this.classList.add('active');    // 💡 켜지면 진한 초록 + 그림자 적용
  } else {
    this.classList.remove('active'); // 💡 꺼지면 원래대로
  }
});

// 3. 여러 줄 드래그 마우스 기능 (기존 로직 유지)
글자상자.addEventListener('mouseup', function() {
  if (!isHidingMode) return;

  const selection = window.getSelection();
  if (selection.rangeCount === 0 || selection.isCollapsed) return;

  const range = selection.getRangeAt(0);
  if (!글자상자.contains(range.commonAncestorContainer)) return;

  const groupId = 'group_' + Date.now() + '_' + Math.random().toString(36).substr(2, 5);

  const startContainer = range.startContainer;
  const startOffset = range.startOffset;
  const endContainer = range.endContainer;
  const endOffset = range.endOffset;

  const textNodes = [];
  if (range.commonAncestorContainer.nodeType === Node.TEXT_NODE) {
    textNodes.push(range.commonAncestorContainer);
  } else {
    const walker = document.createTreeWalker(
      range.commonAncestorContainer,
      NodeFilter.SHOW_TEXT,
      null,
      false
    );
    while (walker.nextNode()) {
      const node = walker.currentNode;
      if (range.intersectsNode(node)) {
        textNodes.push(node);
      }
    }
  }

  for (let i = textNodes.length - 1; i >= 0; i--) {
    const node = textNodes[i];
    const textRange = document.createRange();

    let start = 0;
    let end = node.length;

    if (node === startContainer) start = startOffset;
    if (node === endContainer) end = endOffset;

    if (start === end) continue;

    textRange.setStart(node, start);
    textRange.setEnd(node, end);

    const 가림판 = document.createElement('span');
    가림판.className = '가림판';
    가림판.dataset.group = groupId; 
    
    if (textNodes.length > 1) {
      if (i === 0) {
        가림판.classList.add('시작');
      } else if (i === textNodes.length - 1) {
        가림판.classList.add('끝');
      } else {
        가림판.classList.add('중간');
      }
    }
    
    가림판.appendChild(textRange.extractContents());
    textRange.insertNode(가림판);
  }

  selection.removeAllRanges();
});

// 4. 가림막 클릭 시 그룹 단위 연동 처리 (기존 로직 유지)
글자상자.addEventListener('click', function(e) {
  if (e.target.classList.contains('가림판')) {
    const targetGroupId = e.target.dataset.group;
    const 같은그룹가림막들 = 글자상자.querySelectorAll(`[data-group="${targetGroupId}"]`);
    
    if (isDeleteMode) {
      같은그룹가림막들.forEach(가림막 => {
        가림막.replaceWith(...가림막.childNodes);
      });
      글자상자.normalize();
    } else {
      if (!e.target.classList.contains('보여주기')) {
        같은그룹가림막들.forEach(가림막 => 가림막.classList.add('보여주기'));
        
        setTimeout(() => {
          같은그룹가림막들.forEach(가림막 => 가림막.classList.remove('보여주기'));
        }, 0); 
      }
    }
  }
});

// 5. 빈 상자 청소 (기존 로직 유지)
글자상자.addEventListener('input', function() {
  if (this.textContent.trim() === '') {
    this.innerHTML = ''; 
  }
});