(function(){
  var slides = Array.prototype.slice.call(document.querySelectorAll('[data-slide]'));
  var total = slides.length;
  var idx = 0;
  var locked = false;
  var LOCK_MS = 620;
  var counter = document.getElementById('counter');
  var fill = document.getElementById('progressFill');
  var prevBtn = document.getElementById('prevBtn');
  var nextBtn = document.getElementById('nextBtn');
  var dotsRow = document.getElementById('dotsRow');
  var dots = [];

  for (var i = 0; i < total; i++){
    (function(n){
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'dot';
      b.setAttribute('role','tab');
      b.setAttribute('aria-label','Go to step ' + (n+1) + ' of ' + total);
      b.innerHTML = '<i></i>';
      b.addEventListener('click', function(){ goTo(n); });
      dotsRow.appendChild(b);
      dots.push(b);
    })(i);
  }

  function render(){
    slides.forEach(function(s, n){
      s.classList.toggle('is-active', n === idx);
      s.classList.toggle('is-before', n < idx);
      s.setAttribute('aria-hidden', n === idx ? 'false' : 'true');
    });
    dots.forEach(function(d, n){
      d.classList.toggle('is-on', n === idx);
      d.setAttribute('aria-selected', n === idx ? 'true' : 'false');
    });
    counter.innerHTML = '<b>' + (idx+1) + '</b>&nbsp;of ' + total;
    fill.style.width = (((idx+1)/total)*100) + '%';
    prevBtn.disabled = idx === 0;
    nextBtn.disabled = idx === total - 1;
    nextBtn.querySelector('.nav-label').textContent = idx === total - 2 ? 'Finish' : 'Next';
  }

  function goTo(n){
    var target = Math.max(0, Math.min(total - 1, n));
    if (target === idx || locked) return;
    idx = target;
    render();
    locked = true;
    setTimeout(function(){ locked = false; }, LOCK_MS);
  }
  function next(){ goTo(idx + 1); }
  function prev(){ goTo(idx - 1); }

  prevBtn.addEventListener('click', prev);
  nextBtn.addEventListener('click', next);
  document.getElementById('restartBtn').addEventListener('click', function(){ goTo(0); });

  var wheelAcc = 0, wheelTimer = null;
  window.addEventListener('wheel', function(e){
    e.preventDefault();
    if (locked) return;
    wheelAcc += e.deltaY;
    clearTimeout(wheelTimer);
    wheelTimer = setTimeout(function(){ wheelAcc = 0; }, 180);
    if (Math.abs(wheelAcc) > 42){
      if (wheelAcc > 0) next(); else prev();
      wheelAcc = 0;
    }
  }, { passive:false });

  var touchY = null, touchX = null;
  window.addEventListener('touchstart', function(e){
    if (e.touches.length !== 1) return;
    touchY = e.touches[0].clientY;
    touchX = e.touches[0].clientX;
  }, { passive:true });
  window.addEventListener('touchmove', function(e){ e.preventDefault(); }, { passive:false });
  window.addEventListener('touchend', function(e){
    if (touchY === null) return;
    var dy = touchY - e.changedTouches[0].clientY;
    var dx = touchX - e.changedTouches[0].clientX;
    touchY = null; touchX = null;
    if (Math.abs(dy) < 48 || Math.abs(dy) < Math.abs(dx)) return;
    if (dy > 0) next(); else prev();
  }, { passive:true });

  window.addEventListener('keydown', function(e){
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight' || e.key === 'PageDown' || e.key === ' '){
      e.preventDefault(); next();
    } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft' || e.key === 'PageUp'){
      e.preventDefault(); prev();
    } else if (e.key === 'Home'){ e.preventDefault(); goTo(0); }
    else if (e.key === 'End'){ e.preventDefault(); goTo(total - 1); }
  });

  render();
})();
