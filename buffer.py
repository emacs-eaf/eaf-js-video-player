#!/usr/bin/env python3
# -*- coding: utf-8 -*-

# Copyright (C) 2018 Andy Stewart
#
# Author:     Andy Stewart <lazycat.manatee@gmail.com>
# Maintainer: Andy Stewart <lazycat.manatee@gmail.com>
#
# This program is free software: you can redistribute it and/or modify
# it under the terms of the GNU General Public License as published by
# the Free Software Foundation, either version 3 of the License, or
# any later version.
#
# This program is distributed in the hope that it will be useful,
# but WITHOUT ANY WARRANTY; without even the implied warranty of
# MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
# GNU General Public License for more details.
#
# You should have received a copy of the GNU General Public License
# along with this program.  If not, see <http://www.gnu.org/licenses/>.

import json
from pathlib import Path

from core.webengine import BrowserBuffer


class AppBuffer(BrowserBuffer):
    def __init__(self, buffer_id, url, arguments):
        BrowserBuffer.__init__(self, buffer_id, url, arguments, False)

        self.position = None
        self.loaded = False
        self.load_index_html(__file__)

    def init_app(self):
        path = Path(self.url)
        source = path.as_uri() if path.is_absolute() else self.url
        self.buffer_widget.eval_js(f"init({json.dumps(source)});")
        self.loaded = True
        if self.position is not None:
            self.restore_session_data(self.position)

    def save_session_data(self):
        return str(self.buffer_widget.execute_js("getCurrentTime();"))

    def restore_session_data(self, session_data):
        self.position = session_data
        if self.loaded:
            self.buffer_widget.eval_js(f"setCurrentTime({json.dumps(session_data)});")
