import React from 'react';
import { render } from '@testing-library/react';
import DataProvider from '../../app/DataProvider';
import getSongs from '../../data/songs';

beforeEach(() => {
  localStorage.clear();
  window.location.hash = "";
});

test('renders the app title for a selected family', () => {
  localStorage.setItem("family", "Nielsen_ck");
  const { getAllByText } = render(<DataProvider />);
  expect(getAllByText(/Christmas/i).length).toBeGreaterThan(0);
});

test('sung state is read per family', () => {
  const title = getSongs()[0].title;
  localStorage.setItem("family", "Nielsen_ck");
  localStorage.setItem(`Nielsen_f:${title}`, "1");
  localStorage.setItem(`Nielsen_f:datestamp`, (new Date()).toISOString().split("T")[0]);
  localStorage.setItem(`Nielsen_ck:datestamp`, (new Date()).toISOString().split("T")[0]);
  render(<DataProvider />);
  // Nielsen_ck must not see Nielsen_f's state, and Nielsen_f's state must survive
  expect(localStorage.getItem(`Nielsen_ck:${title}`)).toBeNull();
  expect(localStorage.getItem(`Nielsen_f:${title}`)).toBe("1");
});

test('expired reset only clears the current family', () => {
  const title = getSongs()[0].title;
  localStorage.setItem("family", "Nielsen_ck");
  localStorage.setItem(`Nielsen_ck:${title}`, "1");
  localStorage.setItem(`Nielsen_ck:datestamp`, "2000-01-01");
  localStorage.setItem(`Nielsen_f:${title}`, "1");
  render(<DataProvider />);
  expect(localStorage.getItem(`Nielsen_ck:${title}`)).toBeNull();
  expect(localStorage.getItem(`Nielsen_f:${title}`)).toBe("1");
  expect(localStorage.getItem("family")).toBe("Nielsen_ck");
});
