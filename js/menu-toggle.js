(function(){
	var path = document.querySelector('#header .roofline .roofline__path');
	if(path){
		try{
			var len = path.getTotalLength();
			path.style.strokeDasharray = len;
			path.style.strokeDashoffset = len;
			setTimeout(function(){ path.style.strokeDashoffset = 0; }, 400);
			var logoLink = document.querySelector('#header h1 a');
			if(logoLink){
				logoLink.addEventListener('mouseenter', function(){
					path.style.transition = 'none';
					path.style.strokeDashoffset = len;
					requestAnimationFrame(function(){
						path.style.transition = '';
						requestAnimationFrame(function(){ path.style.strokeDashoffset = 0; });
					});
				});
			}
		}catch(e){}
	}
})();

(function(){
	var trigger = document.querySelector('#header nav a[href="#menu"]');
	var menu = document.getElementById('menu');
	if(!trigger || !menu) return;

	var shade = document.createElement('div');
	shade.id = 'page-shade';
	shade.style.cssText = 'display:none;position:fixed;inset:0;background:rgba(0,0,0,.45);z-index:10000';

	function open(e){
		if(e) e.preventDefault();
		document.body.appendChild(shade);
		shade.style.display = 'block';
		menu.classList.add('visible');
		document.body.classList.add('menu-visible');
	}
	function close(e){
		if(e) e.preventDefault();
		menu.classList.remove('visible');
		document.body.classList.remove('menu-visible');
		shade.style.display = 'none';
		if(shade.parentNode) shade.parentNode.removeChild(shade);
	}

	trigger.addEventListener('click', open);
	var closeBtn = menu.querySelector('.close');
	if(closeBtn) closeBtn.addEventListener('click', close);
	shade.addEventListener('click', close);
	document.addEventListener('keydown', function(e){ if(e.key === 'Escape') close(); });
})();

(function(){
	document.addEventListener('click', function(e){
		var a = e.target.closest ? e.target.closest('a') : null;
		if(!a) return;
		var href = a.getAttribute('href') || '';
		window.dataLayer = window.dataLayer || [];
		if(href.indexOf('tel:') === 0){
			window.dataLayer.push({ event: 'phone_click' });
		}else if(href.indexOf('wa.me') !== -1){
			window.dataLayer.push({ event: 'whatsapp_click' });
		}
	});
})();

/* WeChat "copy ID" — any element with data-wechat-copy="<id>" becomes a tap-to-copy
   control (used on mobile, where there's no deep-link scheme to tap through to the
   WeChat app the way wa.me works for WhatsApp; desktop visitors scan the QR code
   instead). Delegated so it works on anything matching the attribute, present now
   or added later, without needing its own listener wired up per element. */
(function(){
	function copyText(text){
		if(navigator.clipboard && navigator.clipboard.writeText){
			return navigator.clipboard.writeText(text);
		}
		return new Promise(function(resolve, reject){
			try{
				var ta = document.createElement('textarea');
				ta.value = text;
				ta.style.cssText = 'position:fixed;top:-1000px;opacity:0';
				document.body.appendChild(ta);
				ta.focus(); ta.select();
				var ok = document.execCommand('copy');
				document.body.removeChild(ta);
				ok ? resolve() : reject();
			}catch(err){ reject(err); }
		});
	}

	document.addEventListener('click', function(e){
		var btn = e.target.closest ? e.target.closest('[data-wechat-copy]') : null;
		if(!btn) return;
		e.preventDefault();
		var id = btn.getAttribute('data-wechat-copy') || '07757137797';
		window.dataLayer = window.dataLayer || [];
		window.dataLayer.push({ event: 'wechat_copy_click' });

		if(btn.dataset.copying) return;
		btn.dataset.copying = '1';
		var original = btn.hasAttribute('data-orig-label') ? btn.getAttribute('data-orig-label') : btn.textContent;
		if(!btn.hasAttribute('data-orig-label')) btn.setAttribute('data-orig-label', original);

		copyText(id).then(function(){
			btn.textContent = 'Copied!';
		}, function(){
			btn.textContent = 'Copy failed';
		}).then(function(){
			window.setTimeout(function(){
				btn.textContent = btn.getAttribute('data-orig-label');
				delete btn.dataset.copying;
			}, 1600);
		});
	});
})();
