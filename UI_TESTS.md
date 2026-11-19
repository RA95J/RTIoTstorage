# Manual UI Testing Checklist

Mark each completed test with `[x]`.
If a test fails, record the problem and create a bug report.

## 1. Login and Registration
- [ ] Log in with correct credentials.
- [ ] Try logging in with incorrect credentials.
- [ ] Register a new user.
- [ ] Log out successfully.
- [ ] Check that login stays active after refreshing the page.
- [ ] Check that users cannot access protected pages without logging in.

## 2. Password Reset
- [ ] Request a password reset email.
- [ ] Open the reset link and set a new password.
- [ ] Log in with the new password.
- [ ] Check that an invalid or expired reset link does not work.

## 3. Navigation and User Roles
- [ ] Check that all navigation links work.
- [ ] Check that root, admin, and regular users see the correct pages.
- [ ] Check that regular users cannot access admin pages.

## 4. User Management
- [ ] View the user list.
- [ ] Add a new user.
- [ ] Edit user information.
- [ ] Change a user's role.
- [ ] Delete a user.
- [ ] Check that changes are saved correctly.

## 5. Product Management
- [ ] View the product list.
- [ ] Add a new product.
- [ ] Edit product information.
- [ ] Delete a product.
- [ ] Check that product quantities are correct.
- [ ] Check that the product's shelf and location are displayed correctly.
- [ ] Check that the edit form shows the current product information.

## 6. Categories and Shelves
- [ ] Add, edit, and delete a category.
- [ ] Add, edit, and delete a shelf.
- [ ] Assign a product to a shelf.
- [ ] Change a product's shelf location.
- [ ] Check that shelf locations are displayed correctly.

## 7. Loan Cart
- [ ] Add a product to the cart.
- [ ] Add multiple products to the cart.
- [ ] Change product quantities in the cart.
- [ ] Remove a product from the cart.
- [ ] Check that users cannot borrow more products than available.

## 8. Loan Management
- [ ] Create a new loan.
- [ ] View active loans.
- [ ] View completed loans.
- [ ] Check that loan details and product quantities are correct.
- [ ] Check that product shelf locations are displayed.
- [ ] Change a loan's status.
- [ ] Check that the active loan counter updates correctly.

## 9. Product Returns
- [ ] Return a borrowed product.
- [ ] Return only part of the borrowed quantity.
- [ ] Return all borrowed products.
- [ ] Check that returned quantities update correctly.
- [ ] Check that users cannot return more than they borrowed.
- [ ] Check that product availability updates after a return.

## 10. Forms and Error Handling
- [ ] Check that required fields cannot be left empty.
- [ ] Check that invalid values show error messages.
- [ ] Check that successful actions save the correct information.
- [ ] Check that the application handles connection errors without crashing.

## 11. Responsive Design
- [ ] Check that the application works on desktop.
- [ ] Try a few different window sizes on desktop and check how the elements settle.

## 11. Data Persistence
- [ ] Refresh the page and check that saved changes remain.
- [ ] Check that created products and loans remain saved.
- [ ] Check that loan statuses and returned quantities remain correct.