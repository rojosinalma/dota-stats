"""add_api_provider_to_users

Revision ID: 1fcc5dd342d2
Revises: 21e835659a6e
Create Date: 2025-10-27 14:26:29.828780

"""
from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision = '1fcc5dd342d2'
down_revision = '21e835659a6e'
branch_labels = None
depends_on = None


def upgrade() -> None:
    # Add api_provider column to users table
    op.add_column('users', sa.Column('api_provider', sa.String(), server_default='valve', nullable=False))


def downgrade() -> None:
    # Drop api_provider column
    op.drop_column('users', 'api_provider')
