include $(TOPDIR)/rules.mk

PKG_NAME:=luci-app-musegadget
PKG_VERSION:=1.0.0
PKG_RELEASE:=1
PKG_LICENSE:=Apache-2.0

MUSE_SDK_REV:=cfb626ae3accf8a4318f892ef7febc1e2c67dc26
MUSE_SDK_SHA256:=689e8fb732be66c7aa55b8b78752468edd1f1cf24ce9ae0102ebd573fc016010
WEBSOCKETS_SHA256:=f7a866fbc1e97b5c617ee4116daaa09b722101d4a3c170c787450ba409f9736f

include $(INCLUDE_DIR)/package.mk

define Package/luci-app-musegadget
  SECTION:=luci
  CATEGORY:=LuCI
  SUBMENU:=3. Applications
  TITLE:=Muse Gadget (latest SDK, device Bluetooth pairing)
  DEPENDS:=+python3 +python3-cryptography +python3-dbus-fast +bash +ca-bundle +bluez-daemon +dbus +luci-base
  PKGARCH:=all
endef

define Package/luci-app-musegadget/description
  Muse Gadget SDK Linux client on OpenWrt/ImmortalWrt with LuCI page
  (Services -> Muse Gadget). Pairing uses the device's own Bluetooth
  (raw HCI extended advertising); daily run is over the network.
  Commands run as root (maximum permission, owner choice).
endef

define Build/Prepare
	mkdir -p $(PKG_BUILD_DIR)
	curl -fsL --retry 3 -o $(PKG_BUILD_DIR)/muse-sdk.tar.gz \
		https://github.com/meta/muse-gadget-sdk/archive/$(MUSE_SDK_REV).tar.gz
	echo "$(MUSE_SDK_SHA256)  $(PKG_BUILD_DIR)/muse-sdk.tar.gz" | sha256sum -c -
	tar -xzf $(PKG_BUILD_DIR)/muse-sdk.tar.gz -C $(PKG_BUILD_DIR) \
		muse-gadget-sdk-$(MUSE_SDK_REV)/linux/src/musegadget
	curl -fsL --retry 3 -o $(PKG_BUILD_DIR)/websockets.whl \
		https://files.pythonhosted.org/packages/py3/w/websockets/websockets-15.0.1-py3-none-any.whl
	echo "$(WEBSOCKETS_SHA256)  $(PKG_BUILD_DIR)/websockets.whl" | sha256sum -c -
endef

define Build/Compile
endef

define Package/luci-app-musegadget/install
	$(INSTALL_DIR) $(1)/usr/lib/musegadget $(1)/etc/musegadget $(1)/usr/bin
	cp -r $(PKG_BUILD_DIR)/muse-gadget-sdk-$(MUSE_SDK_REV)/linux/src/musegadget \
		$(1)/usr/lib/musegadget/
	python3 -m zipfile -e $(PKG_BUILD_DIR)/websockets.whl $(1)/usr/lib/musegadget/
	cp -r $(CURDIR)/../files/. $(1)/
	$(INSTALL_DIR) $(1)/etc/musegadget/commands.d
	chmod 700 $(1)/etc/musegadget
	chmod +x $(1)/usr/libexec/rpcd/musegadget $(1)/etc/init.d/musegadget
	printf '#!/bin/sh\nexport PYTHONPATH=/usr/lib/musegadget\nexport MUSEGADGET_STATE_DIR=/etc/musegadget\nexec python3 -m musegadget "$$@"\n' \
		> $(1)/usr/bin/musegadget
	chmod +x $(1)/usr/bin/musegadget
endef

define Package/luci-app-musegadget/postinst
#!/bin/sh
[ -n "$${IPKG_INSTROOT}" ] || {
	sed -i 's/^#\?ExchangeMTU = .*/ExchangeMTU = 256/' /etc/bluetooth/main.conf 2>/dev/null
	python3 /usr/lib/musegadget/strip-emsign.py /etc/ssl/certs/ca-certificates.crt 2>/dev/null
	/etc/init.d/rpcd restart 2>/dev/null
}
exit 0
endef

$(eval $(call BuildPackage,luci-app-musegadget))
