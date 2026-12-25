'use strict';
'require view';
'require rpc';
'require ui';
var callStatus = rpc.declare({ object: 'musegadget', method: 'status' });
var callLog = rpc.declare({ object: 'musegadget', method: 'log' });
var callService = rpc.declare({ object: 'musegadget', method: 'service', params: ['action'] });
return view.extend({
	load: function() { return Promise.all([callStatus(), callLog()]); },
	render: function(data) {
		var st = data[0] || {}, log = (data[1] || {}).log || '';
		var btn = function(label, action) {
			return E('button', { 'class': 'btn cbi-button', 'click': function() {
				return callService(action).then(function() { location.reload(); });
			} }, label);
		};
		return E('div', { 'class': 'cbi-map' }, [
			E('h2', {}, 'Muse Gadget'),
			E('div', { 'class': 'cbi-section' }, [
				E('p', {}, '状态：' + (st.running ? '运行中' : '已停止') + '，配对：' + (st.paired ? '已配对' : '未配对') + '（' + (st.ble_name || '') + '）'),
				btn('启动', 'start'), ' ', btn('停止', 'stop'), ' ', btn('重启', 'restart'), ' ',
				btn('开机自启', 'enable'), ' ', btn('取消自启', 'disable')
			]),
			E('div', { 'class': 'cbi-section' }, [
				E('h3', {}, '日志'),
				E('pre', { 'style': 'white-space:pre-wrap' }, log || '无')
			])
		]);
	},
	handleSaveApply: null, handleSave: null, handleReset: null
});
