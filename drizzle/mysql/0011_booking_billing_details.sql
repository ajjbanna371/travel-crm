ALTER TABLE `bookings`
  ADD COLUMN `billing_details` json NULL AFTER `final_itinerary_id`;
