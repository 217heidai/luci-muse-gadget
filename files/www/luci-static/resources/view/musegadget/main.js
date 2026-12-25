'use strict';
'require view';
'require rpc';
'require ui';
var callStatus = rpc.declare({ object: 'musegadget', method: 'status' });
var callLog = rpc.declare({ object: 'musegadget', method: 'log' });
var callService = rpc.declare({ object: 'musegadget', method: 'service', params: ['action'] });
var callSetToken = rpc.declare({ object: 'musegadget', method: 'set_token', params: ['token'] });
var callPair = rpc.declare({ object: 'musegadget', method: 'pair' });
var callUnpair = rpc.declare({ object: 'musegadget', method: 'unpair' });
return view.extend({
	load: function() { return Promise.all([callStatus(), callLog()]); },
	render: function(data) {
		var st = data[0] || {}, log = (data[1] || {}).log || '';
		var btn = function(label, fn) {
			return E('button', { 'class': 'btn cbi-button', 'click': function() {
				return fn().then(function() { location.reload(); });
			} }, label);
		};
		var tokenInput = E('input', { 'type': 'password', 'placeholder': 'mgst_...', 'style': 'width:32em' });
		return E('div', { 'class': 'cbi-map' }, [
			E('h2', {}, 'Muse Gadget'),
			E('div', { 'class': 'cbi-section' }, [
				E('p', {}, '状态：' + (st.running ? '运行中' : '已停止') + '，配对：' + (st.paired ? '已配对' : '未配对') + '（' + (st.ble_name || '') + '）'),
				btn('启动', function() { return callService('start'); }), ' ',
				btn('停止', function() { return callService('stop'); }), ' ',
				btn('重启', function() { return callService('restart'); }), ' ',
				btn('开机自启', function() { return callService('enable'); }), ' ',
				btn('取消自启', function() { return callService('disable'); })
			]),
			E('div', { 'class': 'cbi-section' }, [
				E('h3', {}, '配对'),
				E('p', {}, 'SDK token（gadgets.muse.ai 生成）：'),
				tokenInput, ' ',
				btn('保存 token', function() { return callSetToken(tokenInput.value.trim()); }),
				E('p', {}, '保存后点开始配对，约 30 秒后在 Muse App 添加设备里选 ' + (st.ble_name || '') + '，窗口 10 分钟。'),
				btn('开始配对（开蓝牙广播）', function() { return callPair(); }), ' ',
				btn('解除配对', function() {
					if (!confirm('解除配对后服务停止，需要重新配对。确定？')) return Promise.resolve();
					return callUnpair();
				})
			]),
			E('div', { 'class': 'cbi-section' }, [
				E('h3', {}, '日志'),
				E('pre', { 'style': 'white-space:pre-wrap' }, log || '无')
			])
		]);
	},
	handleSaveApply: null, handleSave: null, handleReset: null
});
